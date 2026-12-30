import { marketingAPI, type ExhibitionEvent, type BudgetPlan, type EventType, type HotelStay } from './marketing-api';

export const EVENT_TYPE_LABEL: Record<EventType, string> = { exhibition: 'Exhibition', roadshow: 'Roadshow', seminar: 'Seminar' };

/** Planned amount per category. Keys match the category labels below. */
export const bookingLabel = (t: EventType) => ({ exhibition: 'Space Booking', roadshow: 'Table Booking', seminar: 'Venue Booking' })[t];
export const suppliesLabel = (t: EventType) => ({ exhibition: 'Exhibition Supplies', roadshow: 'Roadshow Supplies', seminar: 'Seminar Supplies' })[t];
export const LECTURER_LABEL = 'Lecturer Expense';

/** One line per cost item for the type: Space (sq m x price) / Table / Venue booking, Stall, Banner, Machine (not seminars), Lecturer (seminars only). */
export function plannedCategories(type: EventType, p: BudgetPlan): { label: string; amount: number }[] {
  const n = (v?: number) => Number(v || 0);
  return [
    { label: bookingLabel(type), amount: type === 'exhibition' ? n(p.space_area) * n(p.space_rate) : type === 'roadshow' ? n(p.table) : n(p.seminar_booking) },
    { label: 'Stall Design', amount: n(p.stall) },
    { label: 'Banner Design', amount: n(p.banner) },
    { label: 'Travel', amount: n(p.travel_hotel) },
    { label: 'Local Travel', amount: n(p.local_travel) },
    ...(type !== 'seminar' ? [{ label: 'Machine Transportation', amount: n(p.machine_transport) }] : []),
    ...(type === 'seminar' ? [{ label: LECTURER_LABEL, amount: n(p.speaker) }] : []),
    { label: 'Hotel & Accommodation', amount: n(p.hotel) },
    { label: 'Gifting', amount: n(p.gifting) },
    { label: 'Food', amount: n(p.food) },
    { label: suppliesLabel(type), amount: n(p.supplies) },
    { label: 'Other Expense', amount: n(p.other_expense) },
  ];
}

/** Which part of the event a cost item belongs to (budget Excel and PDF). */
const costGroup = (label: string) =>
  ['Travel', 'Local Travel', 'Machine Transportation', 'Hotel & Accommodation'].includes(label) ? 'Travel and stay'
    : / Booking$| Design$/.test(label) ? 'Venue and stall' : 'Event expenses';

export const planTotal = (type: EventType, p: BudgetPlan) => plannedCategories(type, p).reduce((s, c) => s + c.amount, 0);

/** Entries saved before ids existed get their position, which is what their proofs and invoices point to. */
export function withEntryIds(ev: ExhibitionEvent): ExhibitionEvent {
  const ids = <T extends { id?: number }>(list?: T[]) => (list || []).map((e, i) => ({ ...e, id: e.id ?? i }));
  // a hotel saved before stays existed (name + employees only) becomes the first stay
  const oldHotel: HotelStay[] = !ev.hotel_stays?.length && (ev.hotel_name || ev.hotel_employee_ids?.length)
    ? [{ id: 1, name: ev.hotel_name || '', address: '', final_amount: 0, rooms: ev.hotel_employee_ids?.length ? [{ id: 1, employee_ids: ev.hotel_employee_ids, rate: 0, nights: 0 }] : [] }]
    : [];
  return {
    ...ev,
    local_travel_entries: ids(ev.local_travel_entries),
    space_booking_installments: ids(ev.space_booking_installments),
    travel_trips: ids(ev.travel_trips),
    machine_transports: ids(ev.machine_transports),
    food_entries: ids(ev.food_entries),
    supply_entries: ids(ev.supply_entries),
    other_entries: ids(ev.other_entries),
    speaker_entries: ids(ev.speaker_entries),
    hotel_stays: ids(ev.hotel_stays?.length ? ev.hotel_stays : oldHotel).map((s) => ({ ...s, rooms: ids(s.rooms) })),
  };
}

/** Room price x nights, summed over the rooms of one hotel. */
export const stayRoomsTotal = (s: HotelStay) => (s.rooms || []).reduce((t, r) => t + Number(r.rate || 0) * Number(r.nights || 0), 0);
/** What a hotel counts for: the final billed amount if entered, else the room total. */
export const stayAmount = (s: HotelStay) => (Number(s.final_amount || 0) > 0 ? Number(s.final_amount) : stayRoomsTotal(s));

/** Id in seconds (fits the file's integer column), bumped past existing ids so two quick adds never collide. */
export const newEntryId = (list: { id?: number }[]) => Math.max(Math.floor(Date.now() / 1000), ...list.map((e) => (e.id ?? 0) + 1));

/** Single source for event costs (planned vs actual) — used by the Analysis tab and the Excel/PDF report. */
export function eventCostCategories(ev: ExhibitionEvent): { label: string; amount: number; planned: number }[] {
  const sum = (list?: { amount: number }[]) => (list || []).reduce((s, e) => s + Number(e.amount || 0), 0);
  const stall = (ev.stall_vendors || []).find((v) => v.id === ev.stall_selected_vendor_id);
  const planned = plannedCategories(ev.type, ev.budget_plan || {});
  // roadshows used to keep their own table-booking cost; it still counts until a booking amount is entered
  const booking = Number(ev.space_booking_amount || 0) || (ev.type === 'roadshow' ? Number(ev.table_booking_total_cost || 0) : 0);
  return [
    { label: bookingLabel(ev.type), amount: booking },
    { label: 'Stall Design', amount: Number(stall?.amount || 0) },
    { label: 'Banner Design', amount: Number(ev.banner_cost || 0) },
    // travel_cost / hotel_cost hold amounts typed before trips and hotel stays existed
    { label: 'Travel', amount: Number(ev.travel_cost || 0) + (ev.travel_trips || []).reduce((s, t) => s + Number(t.amount || 0), 0) },
    { label: 'Local Travel', amount: (ev.local_travel_entries || []).reduce((s, e) => s + Number(e.amount || 0), 0) },
    ...(ev.type !== 'seminar' ? [{ label: 'Machine Transportation', amount: (ev.machine_transports || []).reduce((s, m) => s + Number(m.amount || 0), 0) }] : []),
    ...(ev.type === 'seminar' ? [{ label: LECTURER_LABEL, amount: sum(ev.speaker_entries) }] : []),
    { label: 'Hotel & Accommodation', amount: Number(ev.hotel_cost || 0) + (ev.hotel_stays || []).reduce((s, h) => s + stayAmount(h), 0) },
    { label: 'Gifting', amount: (ev.gifting_entries || []).reduce((s, e) => s + Number(e.amount || 0) * Number(e.count || 0), 0) },
    { label: 'Food', amount: sum(ev.food_entries) },
    { label: suppliesLabel(ev.type), amount: sum(ev.supply_entries) },
    { label: 'Other Expense', amount: sum(ev.other_entries) },
  ].map((c, i) => ({ ...c, planned: planned[i].amount }));
}

export const eventTotalCost = (ev: ExhibitionEvent) => eventCostCategories(ev).reduce((s, c) => s + c.amount, 0);

/** Same as differenceText without rupees: "12% over budget" / "8% under budget" / "On budget". */
export function differencePercent(planned: number, actual: number): string {
  if (!planned) return '';
  const d = Math.round(((actual - planned) / planned) * 100);
  return d === 0 ? 'On budget' : `${Math.abs(d)}% ${d > 0 ? 'over' : 'under'} budget`;
}

/** "₹500 over budget" / "₹500 under budget" / "On budget". */
export function differenceText(planned: number, actual: number): string {
  const diff = actual - planned;
  if (diff === 0) return 'On budget';
  return `₹${Math.abs(diff).toLocaleString('en-IN')} ${diff > 0 ? 'over' : 'under'} budget`;
}

/**
 * A cell that is a live formula in Excel; the PDF shows `result`.
 * Placeholders: {r} this row; {first} {last} this table's data rows; {first0} {last0} {total0} the main table.
 */
export interface Formula { formula: string; result: number | string }
export type Cell = string | number | Date | null | Formula;

/** One layout shared by Excel and PDF. */
export interface ReportTable {
  title?: string;
  columns: string[];
  money: number[]; // indexes of rupee columns
  percent?: number[];
  rows: Cell[][];
  total?: Cell[];
  at?: number; // first Excel column (0 = A), so small tables sit under wide columns
  excelOnly?: boolean; // whole table
  hide?: number[]; // columns left out of the PDF
  sub?: { col: number; lines: string[] }; // PDF: second line inside a cell
  groups?: { keys: string[]; headings: Record<string, string>; labelCol: number; sumCols: number[] }; // PDF: heading + subtotal per group
}

export interface ReportDoc {
  title: string;
  fileName: string;
  meta: [string, string][];
  tables: ReportTable[]; // the first one is the main table
  notes: string[];
  chart?: { title: string; bars: { label: string; amount: number }[] }; // PDF only
  // used by the event cost report:
  summary?: [string, Cell][]; // key figures above the main table
  graphs?: Graph[]; // wide graphs, PDF and Excel
  excelGraphs?: Graph[]; // Excel only: beside a narrow table, on a Graphs tab for a wide one
  eventSheets?: ReportDoc[]; // Excel: one more tab per event, after the main one
  sheets?: boolean; // Excel: Summary, Graphs and Details tabs, landscape
  tabs?: { name: string; doc: ReportDoc }[]; // one Excel tab and one PDF section each, after the overview
  audit?: { report: 'combined' | 'all' | 'plan' | 'report'; event_ids: number[] }; // recorded when exported
}

/** Horizontal bars: one per series for each row. */
export interface Graph { width?: number; title: string; series: string[]; kind?: 'bullet' | 'pie' | 'split'; rows: { label: string; values: number[]; texts: string[] }[] }

export const cellValue = (c: Cell) => (c && typeof c === 'object' && !(c instanceof Date) ? c.result : c);

const fileBase = (ev: ExhibitionEvent, kind: string) => `${ev.name.replace(/[^\w-]+/g, '_')}_${kind}`;
const inr = (v: number) => v.toLocaleString('en-IN');
const rupees = (v: number) => `₹${inr(v)}`;
const day = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const dates = (ev: ExhibitionEvent) =>
  day(ev.start_date) === day(ev.end_date) ? day(ev.start_date) : `${day(ev.start_date)} to ${day(ev.end_date)}`;
const today = () => day(new Date().toISOString());
const sum = (values: number[]) => values.reduce((s, v) => s + v, 0);
/** A real Excel date (UTC midnight, so the day never shifts with the time zone). */
const excelDate = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00Z`);
const letter = (i: number) => String.fromCharCode(65 + i);
const colSum = (col: number, result: number): Formula => ({ formula: `SUM(${letter(col)}{first}:${letter(col)}{last})`, result });

const eventMeta = (ev: ExhibitionEvent): [string, string][] => [
  ['Event', ev.name],
  ['Type', EVENT_TYPE_LABEL[ev.type]],
  ['Location', ev.location],
  ['Dates', dates(ev)],
  ['Prepared on', today()],
];

/** Amounts as a graph, biggest first; null when there is nothing to compare. */
function amountGraph(title: string, kind: 'pie' | undefined, items: { label: string; amount: number }[], width?: number): Graph[] {
  const list = items.filter((c) => c.amount > 0).sort((a, b) => b.amount - a.amount);
  const total = sum(list.map((c) => c.amount));
  if (list.length < 2) return [];
  return [{ title, kind, width, series: ['Amount'], rows: list.map((c) => ({
    label: c.label.length > 24 && kind !== 'pie' ? `${c.label.slice(0, 22)}…` : c.label, // the label column is narrow
    values: [c.amount], texts: [`${rupees(c.amount)}  (${Math.round((c.amount / total) * 100)}%)`],
  })) }];
}

/** A chart is only worth showing when there are at least two amounts to compare. Biggest first. */
function costChart(title: string, items: { label: string; amount: number }[]): ReportDoc['chart'] {
  const bars = items.filter((i) => i.amount > 0).sort((a, b) => b.amount - a.amount);
  return bars.length > 1 ? { title, bars } : undefined;
}

export function budgetPlanDoc(ev: ExhibitionEvent, plan: BudgetPlan): ReportDoc {
  const details: Record<string, string> = {
    'Space Booking': plan.space_area && plan.space_rate ? `${plan.space_area} sq m × ${rupees(plan.space_rate)}` : '',
    'Stall Design': 'Design and build',
    'Banner Design': 'Design and printing',
    'Table Booking': 'All tables',
    'Venue Booking': 'Venue and setup',
    Travel: plan.people ? `${plan.people} ${plan.people === 1 ? 'person' : 'people'}` : '',
    'Local Travel': 'Cabs and transport',
    'Machine Transportation': 'Moving machines to the venue',
    [LECTURER_LABEL]: 'Fees and honorarium',
    'Hotel & Accommodation': 'Rooms and stay',
    Gifting: 'Giveaways and gifts',
    Food: 'Meals and refreshments',
    [suppliesLabel(ev.type)]: 'Items needed at the event',
    'Other Expense': 'Anything else',
  };
  const items = plannedCategories(ev.type, plan);
  const total = planTotal(ev.type, plan);
  const groups = Array.from(new Set(items.map((c) => costGroup(c.label))));
  const days = Math.round((excelDate(ev.end_date).getTime() - excelDate(ev.start_date).getTime()) / 86400000) + 1;
  const share = (amount: number) => (total ? amount / total : 0);
  const groupTotals = groups.map((g) => ({ label: g, amount: sum(items.filter((c) => costGroup(c.label) === g).map((c) => c.amount)) }));
  return {
    title: 'Budget Plan',
    audit: { report: 'plan', event_ids: [ev.id] },
    fileName: fileBase(ev, 'budget_plan'),
    meta: eventMeta(ev),
    tables: [{
      columns: ['No.', 'Group', 'Item', 'Details', 'Amount', 'Share'],
      money: [4],
      percent: [5],
      rows: items.map((c, i) => [i + 1, costGroup(c.label), c.label, details[c.label] || '—', c.amount,
        { formula: 'IF(E{total0}=0,0,E{r}/E{total0})', result: share(c.amount) }]),
      total: ['', 'Total', '', '', colSum(4, total), colSum(5, total ? 1 : 0)],
    }, {
      title: 'Budget by group',
      columns: ['Group', 'Amount', 'Share'],
      money: [1],
      percent: [2],
      at: 1,
      rows: groupTotals.map(({ label, amount }) => [label, { formula: 'SUMIF($B${first0}:$B${last0},B{r},$E${first0}:$E${last0})', result: amount },
        { formula: 'IF(E{total0}=0,0,C{r}/E{total0})', result: share(amount) }]),
      total: ['Total', colSum(2, total), colSum(3, total ? 1 : 0)],
    }],
    summary: [
      ['Total budget', { formula: 'E{total0}', result: total }],
      ['Event days', String(days)],
      ...(plan.people ? [['People travelling', String(plan.people)] as [string, Cell]] : []),
      ['Budget per day', { formula: `ROUND(E{total0}/${days},0)`, result: Math.round(total / days) }],
    ],
    notes: [],
    excelGraphs: [
      ...amountGraph('Share of budget by group', 'pie', groupTotals, 640),
      ...amountGraph('Budget by cost item', undefined, items, 640),
    ],
    chart: costChart('Where the money goes', items),
  };
}

/** Indian financial year (Apr–Mar) that a YYYY-MM-DD date falls in, e.g. "2026-27". */
export function fyOf(iso: string): string {
  const [y, m] = iso.split('-').map(Number);
  const start = m >= 4 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

/** Quarter of that financial year: Apr–Jun is Q1, Jan–Mar is Q4. */
export function quarterOf(iso: string): { n: number; span: string } {
  const [y, m] = iso.split('-').map(Number);
  const n = Math.floor(((m + 8) % 12) / 3) + 1;
  return { n, span: `${['Apr–Jun', 'Jul–Sep', 'Oct–Dec', 'Jan–Mar'][n - 1]} ${y}` };
}

export const hasBudgetPlan = (ev: ExhibitionEvent) => planTotal(ev.type, ev.budget_plan || {}) > 0;
/** Planned budget only: the plan total, or the typed budget of older events. Never actual spend. */
export const eventBudget = (ev: ExhibitionEvent) =>
  hasBudgetPlan(ev) ? planTotal(ev.type, ev.budget_plan || {}) : Number(ev.budget || 0);

/** One combined budget for the selected exhibitions, for sharing. */
export function yearlyBudgetDoc(events: ExhibitionEvent[], type: EventType = 'exhibition'): ReportDoc {
  const typeName = EVENT_TYPE_LABEL[type];
  const everyone = [...events].sort((a, b) => a.start_date.localeCompare(b.start_date));
  const yearList = Array.from(new Set(everyone.map((e) => fyOf(e.start_date))));
  // events without a budget get their own short list; when none has a budget they stay in the main table
  const budgeted = everyone.filter((e) => eventBudget(e) > 0);
  const list = budgeted.length ? budgeted : everyone;
  const pending = budgeted.length ? everyone.filter((e) => !eventBudget(e)) : [];
  const years = yearList.map((y) => `FY ${y}`).join(', ');
  const itemLabels = plannedCategories(type, {}).map((c) => c.label);
  const total = sum(list.map(eventBudget));

  const keys = list.map((e) => `Q${quarterOf(e.start_date).n}${yearList.length > 1 ? ` FY ${fyOf(e.start_date)}` : ''}`);
  const headings: Record<string, string> = {};
  list.forEach((e, i) => { headings[keys[i]] = `${keys[i]} (${quarterOf(e.start_date).span})`; });

  // Excel columns: A No., B Quarter, C Exhibition, D Location, E From, F To, G.. items, then Total
  const firstItem = 6;
  const totalCol = firstItem + itemLabels.length;
  const items = list.map((e) => (hasBudgetPlan(e) ? plannedCategories(type, e.budget_plan || {}).map((c) => c.amount) : null));
  const itemTotals = itemLabels.map((_, i) => sum(items.map((r) => r?.[i] || 0)));

  const rows: Cell[][] = list.map((e, i) => [
    i + 1, keys[i], e.name, e.location || '—', excelDate(e.start_date), excelDate(e.end_date),
    ...itemLabels.map((_, j) => items[i]?.[j] || null),
    items[i]
      ? { formula: `SUM(${letter(firstItem)}{r}:${letter(totalCol - 1)}{r})`, result: eventBudget(e) }
      : eventBudget(e) || 'Not set',
  ]);

  const unsplit = list.filter((e) => !hasBudgetPlan(e) && eventBudget(e) > 0);
  const names = (l: ExhibitionEvent[]) => l.map((e) => e.name).join(', ');
  const notes = [
    ...(unsplit.length ? [`Budget entered as a single figure (no item breakdown): ${names(unsplit)}.`] : []),
  ];

  return {
    title: `${typeName} Budget: ${years}`,
    audit: { report: 'combined', event_ids: everyone.map((e) => e.id) },
    fileName: `${typeName}_Budget_${years.replace(/[^\w-]+/g, '_')}`,
    meta: [['Prepared on', today()]],
    summary: [
      ['Total budget', { formula: `${letter(totalCol)}{total0}`, result: total }],
      [`${typeName}s`, String(everyone.length)],
      ['Budget pending', String(everyone.length - budgeted.length)],
    ],
    tables: [
      {
        columns: ['No.', 'Quarter', typeName, 'Location', 'From', 'To', ...itemLabels, 'Total'],
        money: [...itemLabels, 'Total'].map((_, i) => firstItem + i),
        rows,
        total: ['', '', 'Grand Total', '', '', '', ...itemTotals.map((v, i) => colSum(firstItem + i, v)), colSum(totalCol, total)],
        hide: [1, 3, 4, 5],
        sub: { col: 2, lines: list.map((e) => `${dates(e)} · ${(e.location || '—').replace(/\s+,/g, ',')}`) },
        groups: { keys, headings, labelCol: 2, sumCols: [...itemLabels, 'Total'].map((_, i) => firstItem + i) },
      },
      {
        title: 'Quarterly Summary',
        // starts at column C, so every cost item sits right under its column in the main table
        columns: ['Quarter', 'With budget', '', '', ...itemLabels, 'Total'],
        money: [1, ...[...itemLabels, 'Total'].map((_, i) => firstItem - 2 + i)],
        at: 2,
        excelOnly: true, // the PDF shows these as subtotals inside the main table
        rows: Object.keys(headings).map((k) => {
          const inQuarter = list.map((_, i) => i).filter((i) => keys[i] === k);
          const sumIf = (col: number, result: number): Formula => ({
            formula: `SUMIF($B$\{first0}:$B$\{last0},$C{r},${letter(col)}$\{first0}:${letter(col)}$\{last0})`, result,
          });
          return [k, { formula: 'COUNTIF($B${first0}:$B${last0},$C{r})', result: inQuarter.length }, '', '',
            ...itemLabels.map((_, j) => sumIf(firstItem + j, sum(inQuarter.map((i) => items[i]?.[j] || 0)))),
            sumIf(totalCol, sum(inQuarter.map((i) => eventBudget(list[i]))))];
        }),
        total: ['Total', colSum(3, list.length), '', '', ...itemTotals.map((v, i) => colSum(firstItem + i, v)), colSum(totalCol, total)],
      },
      {
        title: 'Budget by cost item',
        columns: ['Cost item', 'Budget', 'Share'],
        money: [1],
        percent: [2],
        at: 2,
        excelOnly: true, // the PDF shows this as a chart
        rows: [
          ...itemLabels.map((label, i): [string, string, number] => [label, `${letter(firstItem + i)}{total0}`, itemTotals[i]]),
          ...(unsplit.length ? [['No breakdown', `${letter(totalCol)}{total0}-SUM(${letter(firstItem)}{total0}:${letter(totalCol - 1)}{total0})`, sum(unsplit.map(eventBudget))] as [string, string, number]] : []),
        ].map(([label, formula, amount]) => [label, { formula, result: amount },
          { formula: `IF(${letter(totalCol)}{total0}=0,0,D{r}/${letter(totalCol)}{total0})`, result: total ? amount / total : 0 }]),
        total: ['Total', colSum(3, total), colSum(4, total ? 1 : 0)],
      },
      ...(pending.length ? [{
        title: `Budget pending: ${pending.length} ${typeName.toLowerCase()}${pending.length === 1 ? '' : 's'}, not in the total`,
        columns: [typeName, 'Location', 'From', 'To'],
        money: [],
        at: 2,
        rows: pending.map((e): Cell[] => [e.name, e.location || '—', excelDate(e.start_date), excelDate(e.end_date)]),
      }] : []),
    ],
    excelGraphs: [
      ...amountGraph(`Budget by ${typeName.toLowerCase()}`, undefined, list.map((e) => ({ label: e.name, amount: eventBudget(e) }))),
      ...amountGraph('Budget by cost item', undefined, itemLabels.map((label, i) => ({ label, amount: itemTotals[i] }))),
      ...amountGraph('Share of budget by quarter', 'pie', Object.keys(headings).map((k) => ({ label: headings[k], amount: sum(list.filter((_, i) => keys[i] === k).map(eventBudget)) }))),
    ],
    eventSheets: list.filter(hasBudgetPlan).map((e) => budgetPlanDoc(e, e.budget_plan!)),
    notes,
    chart: costChart('Budget by cost item', [
      ...itemLabels.map((label, i) => ({ label, amount: itemTotals[i] })),
      { label: 'No breakdown', amount: sum(unsplit.map(eventBudget)) },
    ]),
  };
}

const ALL_TYPES: EventType[] = ['exhibition', 'roadshow', 'seminar'];

/** One financial year's budget of exhibitions, roadshows and seminars: an overview, then one tab (Excel) or section (PDF) per type. */
export function allEventsBudgetDoc(events: ExhibitionEvent[], fy: string): ReportDoc {
  const inYear = events.filter((e) => fyOf(e.start_date) === fy);
  const parts = ALL_TYPES.map((type) => {
    const list = inYear.filter((e) => e.type === type);
    const tab = `${EVENT_TYPE_LABEL[type]}s`;
    // lines that only differ in name by type share one row in the overview
    const items = plannedCategories(type, {}).map((c) => (c.label === bookingLabel(type) ? 'Space / table / venue' : c.label === suppliesLabel(type) ? 'Event supplies' : c.label));
    const planned = list.filter(hasBudgetPlan).map((e) => plannedCategories(type, e.budget_plan || {}));
    return {
      type, tab, list, items,
      total: sum(list.map(eventBudget)),
      withBudget: list.filter((e) => eventBudget(e) > 0).length,
      itemTotal: (item: string) => sum(planned.map((p) => p[items.indexOf(item)]?.amount || 0)),
      totalCol: letter(6 + items.length), // same layout as yearlyBudgetDoc
    };
  });
  type Part = (typeof parts)[number];
  // live links to the tab of that type; a type with no events has no tab
  const link = (p: Part, col: string, match: string, key: string, result: number): Cell =>
    (p.list.length ? { formula: `SUMIF(${p.tab}!$${match}:$${match},${key},${p.tab}!$${col}:$${col})`, result } : 0);
  const total = sum(parts.map((p) => p.total));
  const withBudget = sum(parts.map((p) => p.withBudget));
  const share = (amount: number): Cell => ({ formula: 'IF(F{total0}=0,0,F{r}/F{total0})', result: total ? amount / total : 0 });
  const quarters = Array.from(new Map(inYear.map((e) => [quarterOf(e.start_date).n, quarterOf(e.start_date).span]))).sort((a, b) => a[0] - b[0]);
  const itemNames = Array.from(new Set(parts.flatMap((p) => p.items)));
  itemNames.push(...itemNames.splice(itemNames.indexOf('Other Expense'), 1)); // always last
  const noSplit = parts.map((p) => sum(p.list.filter((e) => !hasBudgetPlan(e)).map(eventBudget)));
  const byType = (cells: Cell[], amounts: number[]): Cell[] => [...cells, { formula: 'SUM(C{r}:E{r})', result: sum(amounts) }];
  const typeTotals = (label: string): Cell[] => [label, ...parts.map((p, i) => colSum(2 + i, p.total)), colSum(5, total)];

  return {
    title: `Events Budget: FY ${fy}`,
    audit: { report: 'all', event_ids: inYear.map((e) => e.id) },
    fileName: `Events_Budget_FY_${fy}`,
    meta: [['Prepared on', today()]],
    summary: [
      ['Total budget', { formula: 'F{total0}', result: total }],
      ['Events', String(inYear.length)],
      ['Budget pending', String(inYear.length - withBudget)],
    ],
    tables: [
      {
        columns: ['No.', 'Event type', 'Events', 'With budget', 'Budget pending', 'Budget', 'Share'],
        money: [2, 3, 4, 5],
        percent: [6],
        rows: parts.map((p, i) => [i + 1, p.tab, p.list.length, p.withBudget, p.list.length - p.withBudget, link(p, p.totalCol, 'C', '"Grand Total"', p.total), share(p.total)]),
        total: ['', 'Total', colSum(2, inYear.length), colSum(3, withBudget), colSum(4, inYear.length - withBudget), colSum(5, total), colSum(6, total ? 1 : 0)],
      },
      {
        title: 'By quarter',
        columns: ['Quarter', ...parts.map((p) => p.tab), 'Total'],
        money: [1, 2, 3, 4],
        at: 1,
        rows: quarters.map(([n, span]) => {
          const amounts = parts.map((p) => sum(p.list.filter((e) => quarterOf(e.start_date).n === n).map(eventBudget)));
          return byType([`Q${n} (${span})`, ...parts.map((p, i) => link(p, p.totalCol, 'B', `"Q${n}"`, amounts[i]))], amounts);
        }),
        total: typeTotals('Total'),
      },
      {
        title: 'By cost item',
        columns: ['Cost item', ...parts.map((p) => p.tab), 'Total'],
        money: [1, 2, 3, 4],
        at: 1,
        rows: [
          ...itemNames.map((item) => {
            const amounts = parts.map((p) => p.itemTotal(item));
            return byType([item, ...parts.map((p, i) => (p.items.includes(item) ? link(p, letter(6 + p.items.indexOf(item)), 'C', '"Grand Total"', amounts[i]) : null))], amounts);
          }),
          ...(sum(noSplit) ? [byType(['No breakdown', ...noSplit], noSplit)] : []),
        ],
        total: typeTotals('Total'),
      },
    ],
    excelGraphs: [
      ...amountGraph('Share of budget by event type', 'pie', parts.map((p) => ({ label: p.tab, amount: p.total })), 640),
      ...amountGraph('Budget by cost item', undefined, itemNames.map((item) => ({ label: item, amount: sum(parts.map((p) => p.itemTotal(item))) })), 640),
    ],
    tabs: parts.filter((p) => p.list.length).map((p) => ({ name: p.tab, doc: { ...yearlyBudgetDoc(p.list, p.type), excelGraphs: undefined, eventSheets: undefined } })),
    notes: [],
  };
}

export function eventReportDoc(ev: ExhibitionEvent, employeeName: (id: number) => string = (id) => `Employee #${id}`): ReportDoc {
  const total = eventTotalCost(ev);
  const typed = Number(ev.budget || 0); // plan total, or the typed budget of older events
  const vendor: Record<string, string> = {
    'Space Booking': ev.space_booking_area && ev.space_booking_rate ? `${Number(ev.space_booking_area)} sq m × ${rupees(Number(ev.space_booking_rate))}` : '',
    'Stall Design': (ev.stall_vendors || []).find((v) => v.id === ev.stall_selected_vendor_id)?.name || '',
    'Hotel & Accommodation': (ev.hotel_stays || []).map((h) => h.name).filter(Boolean).join(', '),
  };
  const categories = eventCostCategories(ev);
  const hasPlan = hasBudgetPlan(ev);
  const planned = sum(categories.map((c) => c.planned));
  const status = (p: number, a: number) => (a > p ? 'Over' : a < p ? 'Under' : 'On budget');
  const compare = (p: number, a: number): Cell[] => [
    { formula: 'ABS(E{r}-D{r})', result: Math.abs(a - p) },
    { formula: 'IF(E{r}>D{r},"Over",IF(E{r}<D{r},"Under","On budget"))', result: status(p, a) },
  ];

  const tables: ReportTable[] = [hasPlan
    ? {
        columns: ['No.', 'Item', 'Details', 'Budget', 'Spent', 'Difference', 'Over / Under'],
        money: [3, 4, 5],
        rows: categories.map((c, i) => [i + 1, c.label, vendor[c.label] || '—', c.planned, c.amount, ...compare(c.planned, c.amount)]),
        total: ['', 'Total', '', colSum(3, planned), colSum(4, total), ...compare(planned, total)],
      }
    : {
        columns: ['No.', 'Item', 'Details', 'Spent'],
        money: [3],
        rows: categories.map((c, i) => [i + 1, c.label, vendor[c.label] || '—', c.amount]),
        total: ['', 'Total', '', colSum(3, total)],
      }];

  // details, on their own Excel tab
  if (ev.local_travel_entries?.length) {
    tables.push({
      title: 'Local Travel Expenses', columns: ['Note', 'Employees', 'Amount'], money: [2],
      rows: ev.local_travel_entries.map((e) => [e.note || '—', (e.employee_ids || []).map(employeeName).join(', ') || '—', Number(e.amount || 0)]),
      total: ['Total', '', colSum(2, sum(ev.local_travel_entries.map((e) => Number(e.amount || 0))))],
    });
  }
  if (ev.travel_trips?.length) {
    const mode = (m: string) => m.charAt(0).toUpperCase() + m.slice(1);
    tables.push({
      title: 'Travel', columns: ['Type', 'Route', 'Date', 'Travellers', 'Amount'], money: [4],
      rows: ev.travel_trips.map((t) => [mode(t.mode || 'trip'), [t.from, t.to].filter(Boolean).join(' → ') || '—', t.date ? day(t.date) : '—',
        (t.employee_ids || []).map(employeeName).join(', ') || '—', Number(t.amount || 0)]),
      total: ['Total', '', '', '', colSum(4, sum(ev.travel_trips.map((t) => Number(t.amount || 0))))],
    });
  }
  if (ev.hotel_stays?.length) {
    tables.push({
      title: 'Hotel & Accommodation', columns: ['Hotel', 'Rooms', 'Room total', 'Final billed', 'Counted'], money: [2, 3, 4],
      rows: ev.hotel_stays.map((h) => [h.name || '—', (h.rooms || []).length, stayRoomsTotal(h), Number(h.final_amount || 0), stayAmount(h)]),
      total: ['Total', '', '', '', colSum(4, sum(ev.hotel_stays.map(stayAmount)))],
    });
  }
  if (ev.gifting_entries?.length) {
    const amount = (e: { count?: number; amount?: number }) => Number(e.count || 0) * Number(e.amount || 0);
    tables.push({
      title: 'Gifting', columns: ['Item', 'Count', 'Rate', 'Amount'], money: [1, 2, 3],
      rows: ev.gifting_entries.map((e) => [e.name || '—', Number(e.count || 0), Number(e.amount || 0), { formula: 'B{r}*C{r}', result: amount(e) }]),
      total: ['Total', '', '', colSum(3, sum(ev.gifting_entries.map(amount)))],
    });
  }
  if (ev.machine_transports?.length) {
    tables.push({
      title: 'Machine Transportation', columns: ['Vehicle', 'Number', 'Machines', 'Route', 'Amount'], money: [4],
      rows: ev.machine_transports.map((m) => [m.vehicle || '—', m.vehicle_number || '—', (m.machines ?? (m.machine ? [m.machine] : [])).join(', ') || '—',
        [m.from, m.to].filter(Boolean).join(' → ') || '—', Number(m.amount || 0)]),
      total: ['Total', '', '', '', colSum(4, sum(ev.machine_transports.map((m) => Number(m.amount || 0))))],
    });
  }
  // Food, Exhibition Supplies, Other Expense: a note and an amount each
  const noteLists: [string, { note?: string; amount: number }[] | undefined][] = [
    ['Supplies', ev.supply_entries], ['Other Expense', ev.other_entries],
  ];
  if (ev.food_entries?.length) {
    tables.push({
      title: 'Food', columns: ['Date', 'Note', 'Amount'], money: [2],
      rows: ev.food_entries.map((e) => [e.date ? day(e.date) : '—', e.note || '—', Number(e.amount || 0)]),
      total: ['Total', '', colSum(2, sum(ev.food_entries.map((e) => Number(e.amount || 0))))],
    });
  }
  for (const [title, list] of noteLists) {
    if (!list?.length) continue;
    tables.push({
      title: title === 'Supplies' ? suppliesLabel(ev.type) : title, columns: ['Note', 'Amount'], money: [1],
      rows: list.map((e) => [e.note || '—', Number(e.amount || 0)]),
      total: ['Total', colSum(1, sum(list.map((e) => Number(e.amount || 0))))],
    });
  }
  if (ev.speaker_entries?.length) {
    tables.push({
      title: LECTURER_LABEL, columns: ['Lecturer', 'Note', 'Fee'], money: [2],
      rows: ev.speaker_entries.map((e) => [e.name || '—', e.note || '—', Number(e.amount || 0)]),
      total: ['Total', '', colSum(2, sum(ev.speaker_entries.map((e) => Number(e.amount || 0))))],
    });
  }
  if (ev.space_booking_installments?.length) {
    tables.push({
      title: 'Space Booking Payments', columns: ['Date', 'Status', 'Amount'], money: [2],
      rows: ev.space_booking_installments.map((p) => [p.due_date ? day(p.due_date) : '—', p.paid ? 'Paid' : 'Pending', Number(p.amount || 0)]),
      total: ['Total', '', colSum(2, sum(ev.space_booking_installments.map((p) => Number(p.amount || 0))))],
    });
  }
  if (ev.selected_employee_ids?.length) {
    tables.push({
      title: 'Employees on this Event', columns: ['No.', 'Name'], money: [],
      rows: ev.selected_employee_ids.map((id, i) => [i + 1, employeeName(id)]),
    });
  }

  const budget = hasPlan ? planned : typed;
  const spentCol = hasPlan ? 'E' : 'D';
  const summary: [string, Cell][] = [
    ['Budget', budget ? (hasPlan ? { formula: 'D{total0}', result: budget } : budget) : 'Not set'],
    ['Spent', { formula: `${spentCol}{total0}`, result: total }],
    ...(budget ? [[total > budget ? 'Over budget by' : total < budget ? 'Under budget by' : 'Difference', Math.abs(budget - total)] as [string, Cell]] : []),
  ];

  const graphs: Graph[] = [];
  if (hasPlan && total > 0) {
    graphs.push({
      title: 'Budget vs Spent by Cost Item', kind: 'bullet', series: ['Budget', 'Spent'],
      rows: categories.filter((c) => c.planned || c.amount).map((c) => ({ label: c.label, values: [c.planned, c.amount], texts: [rupees(c.planned), rupees(c.amount)] })),
    });
  }
  const spentItems = categories.filter((c) => c.amount > 0).sort((a, b) => b.amount - a.amount);
  if (spentItems.length > 1) {
    graphs.push({
      title: 'Where the Money Went (share of total spent)', kind: 'pie', series: ['Spent'],
      rows: spentItems.map((c) => ({ label: c.label, values: [c.amount], texts: [`${rupees(c.amount)}  (${Math.round((c.amount / total) * 100)}%)`] })),
    });
  }
  const pays = ev.space_booking_installments || [];
  const paid = sum(pays.filter((p) => p.paid).map((p) => Number(p.amount || 0)));
  const pending = sum(pays.filter((p) => !p.paid).map((p) => Number(p.amount || 0)));
  const finalised = Number(ev.space_booking_amount) || 0;
  if (total > 0 && paid + pending > 0) {
    const open = Math.max(0, finalised - paid - pending);
    graphs.push({
      title: `Space Booking Payments (finalised ${rupees(finalised)})`, kind: 'split', series: ['Paid', 'Pending', 'Not scheduled'],
      rows: [{ label: 'Space booking', values: [paid, pending, open], texts: [rupees(paid), rupees(pending), rupees(open)] }],
    });
  }

  const title = `${EVENT_TYPE_LABEL[ev.type]} Cost Report`;
  return {
    title,
    audit: { report: 'report', event_ids: [ev.id] },
    // no characters that Windows or macOS reject in a file name
    fileName: `${title} - ${ev.name} - ${day(ev.start_date)}`.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim(),
    meta: [...eventMeta(ev), ['Status', ev.status === 'ended' ? 'Ended (final)' : 'Active (so far)']],
    tables,
    notes: [],
    summary,
    graphs,
    sheets: true,
  };
}

/** One wide graph as SVG. Spent is solid navy and Budget light grey, so they differ in black and white too. */
function barsSvg(g: Graph): { svg: string; width: number; height: number } {
  const width = g.width ?? 1000, labelW = 170, textW = g.width ? 150 : 230, barH = g.series.length > 1 ? 17 : 22, gap = 14, top = 64;
  const rowH = g.series.length * (barH + 3) + gap;
  const height = top + g.rows.length * rowH + 4;
  const max = Math.max(1, ...g.rows.flatMap((r) => r.values));
  const colour = (n: string) => (n === 'Budget' ? '#b4bcc8' : '#1f3864');
  const text = (x: number, y: number, value: string, extra = '') => `<text x="${x}" y="${y}" ${extra}>${esc(value)}</text>`;
  const bars = g.rows.map((r, i) => {
    const y = top + i * rowH;
    return text(labelW - 12, y + (rowH - gap) / 2 + 4, r.label, 'text-anchor="end" font-weight="700"') + r.values.map((v, k) => {
      const w = (v / max) * (width - labelW - textW), by = y + k * (barH + 3);
      return `<rect x="${labelW}" y="${by}" width="${w.toFixed(1)}" height="${barH}" fill="${colour(g.series[k])}"/>${text(labelW + w + 8, by + barH / 2 + 4.5, r.texts[k])}`;
    }).join('');
  }).join('');
  const legend = g.series.length > 1
    ? g.series.map((n, k) => `<rect x="${labelW + k * 100}" y="36" width="13" height="13" fill="${colour(n)}"/>${text(labelW + k * 100 + 19, 47, n)}`).join('') : '';
  return {
    width, height,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="Arial, Helvetica, sans-serif" font-size="13" fill="#000"><rect width="${width}" height="${height}" fill="#fff"/>${text(0, 18, g.title, 'font-size="16" font-weight="700" fill="#1f3864"')}${legend}<line x1="${labelW}" y1="${top - 6}" x2="${labelW}" y2="${height}" stroke="#555"/>${bars}</svg>`,
  };
}

const PIE_COLOURS = ['#1f3864', '#2e75b6', '#9dc3e6', '#7f7f7f', '#bfbfbf', '#c55a11', '#548235'];
const frame = (title: string, width: number, height: number, inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="Arial, Helvetica, sans-serif" font-size="13" fill="#000"><rect width="${width}" height="${height}" fill="#fff"/><text x="0" y="18" font-size="16" font-weight="700" fill="#1f3864">${esc(title)}</text>${inner}</svg>`;
const swatch = (x: number, y: number, fill: string, label: string) => `<rect x="${x}" y="${y}" width="13" height="13" fill="${fill}"/><text x="${x + 19}" y="${y + 11}">${esc(label)}</text>`;

/** Budget vs Spent: each row has its own scale, so one huge budget cannot squash the rest. Grey band = budget, black line = its end, navy bar = spent (dark red once over). */
function bulletSvg(g: Graph) {
  const width = 1000, labelW = 170, textW = 260, rowH = 34, top = 60, area = width - labelW - textW;
  const height = top + g.rows.length * rowH + 4;
  const rows = g.rows.map((r, i) => {
    const y = top + i * rowH, [budget, spent] = r.values, over = spent > budget;
    const scale = (v: number) => (v / (Math.max(budget, spent) * 1.05 || 1)) * area;
    return `<text x="${labelW - 12}" y="${y + 17}" text-anchor="end" font-weight="700">${esc(r.label)}</text>`
      + `<rect x="${labelW}" y="${y}" width="${scale(budget).toFixed(1)}" height="24" fill="#d9dee6"/>`
      + `<rect x="${labelW}" y="${y + 6}" width="${scale(spent).toFixed(1)}" height="12" fill="${over ? '#c00000' : '#1f3864'}"/>`
      + `<rect x="${(labelW + scale(budget) - 1.5).toFixed(1)}" y="${y - 3}" width="3" height="30" fill="#000"/>`
      + `<text x="${labelW + area + 14}" y="${y + 17}">${esc(`${r.texts[1]} of ${r.texts[0]}`)}</text>`;
  }).join('');
  const legend = swatch(labelW, 34, '#d9dee6', 'Budget (black line)') + swatch(labelW + 190, 34, '#1f3864', 'Spent') + swatch(labelW + 280, 34, '#c00000', 'Over budget') + `<text x="${labelW + 420}" y="45" fill="#555">Each row has its own scale</text>`;
  return { width, height, svg: frame(g.title, width, height, `${legend}${rows}`) };
}

/** Pie with a legend that carries the amount and share, so it reads in black and white. */
function pieSvg(g: Graph) {
  const width = g.width ?? 1000, cx = 170, cy = 150, r = 105, height = Math.max(2 * cy - 20, 70 + g.rows.length * 28 + 10);
  const total = sum(g.rows.map((x) => x.values[0])) || 1;
  let angle = -Math.PI / 2;
  const slices = g.rows.map((x, i) => {
    const frac = x.values[0] / total, fill = PIE_COLOURS[i % PIE_COLOURS.length], end = angle + frac * 2 * Math.PI;
    const pt = (a: number) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    const d = frac >= 0.9999 ? '' : `M${cx} ${cy} L${pt(angle)} A${r} ${r} 0 ${frac > 0.5 ? 1 : 0} 1 ${pt(end)} Z`;
    angle = end;
    return (d ? `<path d="${d}" fill="${fill}" stroke="#fff" stroke-width="2"/>` : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`)
      + swatch(g.width ? 330 : 400, 70 + i * 28, fill, `${x.label}   ${x.texts[0]}`);
  }).join('');
  return { width, height, svg: frame(g.title, width, height, slices) };
}

/** One stacked bar split into parts (paid, pending, not scheduled), with each amount written under it. */
function splitSvg(g: Graph) {
  const width = 1000, height = 150, colours = ['#548235', '#c55a11', '#bfbfbf'];
  const [vals, texts] = [g.rows[0].values, g.rows[0].texts], total = sum(vals) || 1;
  let x = 0;
  const bar = vals.map((v, i) => { const w = (v / total) * width, out = `<rect x="${x.toFixed(1)}" y="40" width="${w.toFixed(1)}" height="36" fill="${colours[i]}"/>`; x += w; return out; }).join('');
  const legend = g.series.map((n, i) => swatch(i * 300, 100, colours[i], `${n}   ${texts[i]}`)).join('');
  return { width, height, svg: frame(g.title, width, height, bar + legend) };
}

/** One wide graph as SVG; the kind picks bars, bullet, pie or a split bar. */
export function graphSvg(g: Graph): { svg: string; width: number; height: number } {
  return g.kind === 'bullet' ? bulletSvg(g) : g.kind === 'pie' ? pieSvg(g) : g.kind === 'split' ? splitSvg(g) : barsSvg(g);
}

/** Excel cannot show SVG, so the browser turns the same graph into a sharp PNG picture. */
async function svgToPng(g: { svg: string; width: number; height: number }): Promise<string> {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(g.svg)}`;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = g.width * 2;
  canvas.height = g.height * 2;
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}

const NAVY = 'FF1F3864';

/** Print-ready sheets with real numbers and live formulas. exceljs is loaded only on download. */
export async function buildWorkbook(doc: ReportDoc, picture: typeof svgToPng = svgToPng, into?: { wb: any; tab: string }) {
  const mod: any = await import('exceljs');
  const wb = into?.wb ?? new (mod.default || mod).Workbook();
  const main = doc.tables[0];
  const wide = main.columns.length > 7;
  const beside = !wide && !doc.sheets && doc.excelGraphs?.length ? doc.excelGraphs : null; // graphs next to the table
  const landscape = !!doc.sheets || wide || !!beside;
  const thin = { style: 'thin', color: { argb: 'FFD9DFE8' } };
  const lakh = '[>=10000000]##\\,##\\,##\\,##0;[>=100000]##\\,##\\,##0;##,##0';
  let mainRows = { first: 0, last: 0, total: 0 };
  const places = (r: number, first = 0, last = 0) => ({ r, first, last, first0: mainRows.first, last0: mainRows.last, total0: mainRows.total });
  const fill = (f: string, at: Record<string, number>) => f.replace(/\{(\w+)\}/g, (_, k) => String(at[k]));

  const newSheet = (name: string) => wb.addWorksheet(name, {
    pageSetup: {
      paperSize: 9, orientation: landscape ? 'landscape' : 'portrait', horizontalCentered: true,
      fitToPage: true, fitToWidth: 1, fitToHeight: 0,
      margins: { left: 0.35, right: 0.35, top: 0.5, bottom: 0.6, header: 0.2, footer: 0.3 },
    },
    headerFooter: { oddFooter: '&RPage &P of &N' },
    views: [{ showGridLines: false }],
  });

  // each column is as wide as its longest value in any table that uses it
  const sizeColumns = (ws: any, tables: ReportTable[]) => {
    const longest: number[] = [];
    for (const t of tables) {
      for (const row of [t.columns, ...t.rows, t.total || []] as Cell[][]) {
        row.forEach((c, i) => {
          const v = cellValue(c);
          const length = v instanceof Date ? 11 : typeof v === 'number' ? inr(v).length : String(v ?? '').length;
          const col = (t.at || 0) + i;
          // headings may wrap, so they only need room for their longest word
          const need = row === (t.columns as Cell[]) ? Math.max(...String(v).split(' ').map((w) => w.length)) : length;
          longest[col] = Math.max(longest[col] || 0, need);
        });
      }
    }
    ws.columns = Array.from(longest, (n) => ({ width: Math.min(doc.sheets ? 48 : 34, Math.max(doc.sheets ? 14 : 6, (n || 0) + 3)) }));
  };

  // white title on a navy band, as wide as the content
  const heading = (ws: any, text: string, columns: number) => {
    const row = ws.addRow([text]);
    for (let i = 1; i <= columns; i++) {
      const cell = row.getCell(i);
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
      cell.font = { bold: true, size: 16, color: { argb: 'FFFFFFFF' } };
      cell.alignment = { vertical: 'middle' };
    }
    row.height = 32;
  };

  const ws = newSheet(into?.tab ?? (doc.sheets || doc.tabs ? 'Summary' : 'Budget'));
  sizeColumns(ws, doc.sheets ? [main] : doc.tables);
  const GRAPH_COLS = 7; // of 13 characters, about 670px: room for a 640px graph
  if (beside) for (let i = 1; i <= GRAPH_COLS; i++) ws.getColumn(main.columns.length + 1 + i).width = 13;
  heading(ws, doc.title, main.columns.length + (beside ? 1 + GRAPH_COLS : 0));
  doc.meta.forEach(([label, value]) => { ws.addRow([`${label}: ${value}`]).font = { size: 10 }; });
  ws.addRow(['All amounts in ₹']).font = { size: 10, italic: true };

  let summaryRow = 0;
  if (doc.summary) {
    ws.addRow([]);
    summaryRow = ws.rowCount + 1;
    doc.summary.forEach(() => ws.addRow(['']));
  }

  const writeTable = (ws: any, table: ReportTable, index: number) => {
    ws.addRow([]);
    const offset = table.at || 0;
    if (table.title) ws.getCell(ws.rowCount + 1, offset + 1).value = table.title;
    if (table.title) ws.getRow(ws.rowCount).font = { bold: true, size: 12, color: { argb: NAVY } };

    const headerRow = ws.rowCount + 1;
    const first = headerRow + 1;
    const last = headerRow + table.rows.length;
    if (index === 0) mainRows = { first, last, total: last + 1 };

    const write = (rowNumber: number, cells: Cell[], kind: 'head' | 'body' | 'total') => {
      cells.forEach((c, i) => {
        const cell = ws.getCell(rowNumber, offset + i + 1);
        if (c && typeof c === 'object' && !(c instanceof Date)) {
          cell.value = { formula: fill(c.formula, places(rowNumber, first, last)), result: c.result };
        } else {
          cell.value = c === '' ? null : c;
        }
        const numeric = table.money.includes(i) || table.percent?.includes(i) || (i > 0 && typeof c === 'number');
        cell.border = { top: thin, bottom: thin, left: thin, right: thin };
        cell.alignment = { vertical: 'middle', wrapText: true, horizontal: kind === 'head' ? 'center' : numeric ? 'right' : i === 0 && !offset && (table.columns[0] === 'No.') ? 'center' : 'left' };
        cell.font = { size: 11, bold: kind !== 'body', color: { argb: kind === 'head' ? 'FFFFFFFF' : 'FF000000' } };
        if (kind === 'body' && (rowNumber - first) % 2) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF3F6FA' } };
        if (kind === 'head') cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
        if (kind === 'total') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCE6F1' } };
          cell.border = { top: { style: 'medium', color: { argb: NAVY } }, bottom: { style: 'medium', color: { argb: NAVY } }, left: thin, right: thin };
        }
        if (kind !== 'head') {
          if (table.money.includes(i)) cell.numFmt = lakh;
          else if (table.percent?.includes(i)) cell.numFmt = '0%';
          else if (c instanceof Date) cell.numFmt = 'dd-mmm-yy';
        }
      });
    };

    write(headerRow, table.columns, 'head');
    table.rows.forEach((r, i) => write(first + i, r, 'body'));
    if (table.total) write(last + 1, table.total, 'total');

    for (let n = headerRow; n <= last + (table.total ? 1 : 0); n++) ws.getRow(n).height = 20;
    if (index === 0) {
      ws.getRow(headerRow).height = 34;
      ws.views = [{ state: 'frozen', ySplit: headerRow, xSplit: wide ? 3 : 0, showGridLines: false }];
      ws.pageSetup.printTitlesRow = `${headerRow}:${headerRow}`;
      if (wide) ws.autoFilter = { from: { row: headerRow, column: 1 }, to: { row: last, column: table.columns.length } };
    }
  };

  (doc.sheets ? [main] : doc.tables).forEach((table, index) => writeTable(ws, table, index));

  doc.summary?.forEach(([label, c], i) => {
    // a wide table has its name column third; the narrow Quarter column before it would cut the labels off
    const [name, value] = [ws.getCell(summaryRow + i, wide ? 3 : 2), ws.getCell(summaryRow + i, wide ? 4 : 3)];
    name.value = label;
    value.value = c && typeof c === 'object' && !(c instanceof Date) ? { formula: fill(c.formula, places(summaryRow + i)), result: c.result } : c;
    value.numFmt = lakh;
    value.alignment = { horizontal: 'right' };
    name.font = value.font = { bold: true, size: 11 };
    name.border = value.border = { top: thin, bottom: thin, left: thin, right: thin };
    name.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDEDED' } };
  });

  if (doc.notes.length) {
    ws.addRow([]);
    doc.notes.forEach((note) => { ws.addRow([`Note: ${note}`]).font = { size: 10, italic: true }; });
  }
  ws.addRow([]);
  ws.addRow([]).height = 48; // room to sign above the line
  const sign = ws.rowCount + 1;
  ws.getCell(sign, 2).value = 'Prepared by: ______________________';
  // side by side on the wide sheet; stacked on narrow ones, where a second column would be cut off
  if (!wide && !(doc.sheets && main.columns.length >= 7)) ws.getRow(sign + 1).height = 48;
  const side = wide || (!!doc.sheets && main.columns.length >= 7); // too few columns: stack them
  ws.getCell(side ? sign : sign + 2, wide ? 10 : side ? main.columns.length - 2 : 2).value = 'Approved by: ______________________';

  const place = async (sheet: any, g: Graph, col: number, row: number) => {
    const drawn = graphSvg(g);
    sheet.addImage(wb.addImage({ base64: await picture(drawn), extension: 'png' }), { tl: { col, row }, ext: { width: drawn.width, height: drawn.height } });
    return drawn.height;
  };
  if (beside) {
    ws.pageSetup.fitToHeight = 1; // table and graphs together on one page
    // rows from the summary down are about 27px each
    let row = summaryRow - 1;
    for (const g of beside) row += Math.ceil((await place(ws, g, main.columns.length + 1, row)) / 25) + 1;
  }

  const tabGraphs = doc.graphs ?? (beside ? undefined : doc.excelGraphs);
  if (tabGraphs?.length) {
    const gs = newSheet('Graphs');
    gs.pageSetup.fitToHeight = 1; // both graphs on one page
    gs.columns = Array.from({ length: 16 }, () => ({ width: 9.15 })); // about 1000px
    heading(gs, doc.graphs ? `${doc.title}: ${doc.meta[0][1]}` : doc.title, 16);
    gs.mergeCells('A1:P1');
    let row = 2;
    for (const g of tabGraphs) row += Math.ceil((await place(gs, g, 0, row)) / 20) + 2;
    for (let r = 2; r <= row; r++) gs.getRow(r).height = 15; // 20px, and keeps the pictures inside the printed area
    gs.pageSetup.printArea = `A1:P${row}`;
  }

  if (doc.sheets && doc.tables.length > 1) {
    const ds = newSheet('Details');
    sizeColumns(ds, doc.tables.slice(1));
    heading(ds, `Details: ${doc.meta[0][1]}`, Math.max(...doc.tables.slice(1).map((t) => t.columns.length)));
    doc.tables.slice(1).forEach((table, i) => writeTable(ds, table, i + 1));
  }
  // Excel tab names: at most 31 characters, none of []:*?/\\ ; the number keeps them unique
  for (const [i, d] of (doc.eventSheets ?? []).entries()) {
    await buildWorkbook(d, picture, { wb, tab: `${i + 1}. ${d.meta[0][1].replace(/[[\]:*?/\\]/g, ' ')}`.slice(0, 31).replace(/['\s]+$/, '') });
  }
  for (const t of doc.tabs ?? []) await buildWorkbook(t.doc, picture, { wb, tab: t.name });
  if (!into) wb.eachSheet((sheet: any) => sheet.eachRow((row: any) => row.eachCell((c: any) => { c.font = { ...c.font, name: 'Calibri' }; })));
  return wb;
}

// a failed log entry must never block the download
const logExport = (doc: ReportDoc, format: 'excel' | 'pdf') => {
  if (doc.audit) marketingAPI.logEventExport({ ...doc.audit, format }).catch(() => {});
};

export async function downloadExcel(doc: ReportDoc): Promise<void> {
  const wb = await buildWorkbook(doc);
  const blob = new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${doc.fileName}.xlsx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  logExport(doc, 'excel');
}

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

function tableHtml(t: ReportTable): string {
  const shown = t.columns.map((_, i) => i).filter((i) => !t.hide?.includes(i));
  const numeric = (i: number) => t.money.includes(i) || !!t.percent?.includes(i);
  const text = (c: Cell, i: number) => {
    const v = cellValue(c);
    if (!v && numeric(i) && v !== '') return '–'; // nothing planned or spent
    if (v instanceof Date) return day(v.toISOString());
    if (typeof v === 'number' && t.percent?.includes(i)) return `${Math.round(v * 100)}%`;
    if (typeof v === 'number' && t.money.includes(i)) return inr(v);
    return String(v ?? '');
  };
  const last = shown[shown.length - 1];
  const cellClass = (i: number, c: Cell) => {
    const list = [numeric(i) && 'n', numeric(i) && !cellValue(c) && 'nil', numeric(i) && i === last && 'sum'].filter(Boolean);
    return list.length ? ` class="${list.join(' ')}"` : '';
  };
  const tr = (cells: Cell[], cls = '', subLine = '') => `<tr${cls ? ` class="${cls}"` : ''}>${shown.map((i) =>
    `<td${cellClass(i, cells[i])}>${esc(text(cells[i], i))}${subLine && i === t.sub?.col ? `<small>${esc(subLine)}</small>` : ''}</td>`).join('')}</tr>`;

  let body = '';
  const g = t.groups;
  if (g) {
    for (const key of Object.keys(g.headings)) {
      const members = t.rows.map((_, i) => i).filter((i) => g.keys[i] === key);
      body += `<tr class="group"><td colspan="${shown.length}">${esc(g.headings[key])}</td></tr>`;
      body += members.map((i) => tr(t.rows[i], '', t.sub?.lines[i])).join('');
      body += tr(t.columns.map((_, col) => (col === g.labelCol ? `${key} subtotal`
        : g.sumCols.includes(col) ? sum(members.map((i) => Number(cellValue(t.rows[i][col])) || 0)) || null : '')), 'subtotal');
    }
  } else {
    body = t.rows.map((r, i) => tr(r, '', t.sub?.lines[i])).join('');
  }
  const head = shown.map((i) => `<th${numeric(i) ? ' class="n"' : ''}>${esc(t.columns[i])}</th>`).join('');
  return `${t.title ? `<h2>${esc(t.title)}</h2>` : ''}<table${shown.length > 7 ? ' class="wide"' : ''}><thead><tr>${head}</tr></thead><tbody>${body}${t.total ? tr(t.total, 'total') : ''}</tbody></table>`;
}

/** Small single-colour bar chart; each bar carries its amount and share, so it reads in black and white. */
function chartHtml(chart: NonNullable<ReportDoc['chart']>): string {
  const all = sum(chart.bars.map((b) => b.amount));
  const max = Math.max(...chart.bars.map((b) => b.amount));
  return `<figure><h2>${esc(chart.title)}</h2>${chart.bars.map((b) =>
    `<div class="bar"><span>${esc(b.label)}</span><i><u style="width:${((b.amount / max) * 100).toFixed(1)}%"></u></i><b>${rupees(b.amount)} (${Math.round((b.amount / all) * 100)}%)</b></div>`).join('')}</figure>`;
}

const SIGN = '<div class="sign"><div>Prepared by</div><div>Approved by</div></div>';

/** Title, key figures, tables and graphs of one report; a report with tabs is several of these, each on its own page. */
function sectionHtml(doc: ReportDoc): string {
  const tables = doc.tables.filter((t) => !t.excelOnly);
  const figure = (c: Cell) => { const v = cellValue(c); return typeof v === 'number' ? rupees(v) : String(v ?? ''); };
  const summary = doc.summary
    ? `<div class="summary">${doc.summary.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(figure(v))}</b></div>`).join('')}</div>` : '';
  const graphs = (doc.graphs || []).map((g) => `<figure class="graph">${graphSvg(g).svg}</figure>`).join('');
  const more = tables.slice(1).map(tableHtml);
  return `<h1>${esc(doc.title)}</h1>
<div class="head"><dl>${doc.meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl><span class="unit">All amounts in ₹</span></div>
${summary}${tableHtml(tables[0])}
${graphs && `<div class="page">${graphs}</div>`}
${doc.sheets && more.length ? '<div class="page"></div>' : ''}${doc.tabs ? `<div class="pair">${more.map((t) => `<div>${t}</div>`).join('')}</div>` : more.join('')}
${doc.notes.length ? `<ul class="notes">${doc.notes.map((n) => `<li>Note: ${esc(n)}</li>`).join('')}</ul>` : ''}
${doc.chart ? chartHtml(doc.chart) : ''}`;
}

export function reportHtml(doc: ReportDoc): string {
  const wide = !!doc.sheets || !!doc.tabs || doc.tables[0].columns.length > 7;
  return `<!doctype html><meta charset="utf-8"><title>${esc(doc.fileName)}</title>
<style>
@page{size:A4${wide ? ' landscape' : ''};margin:14mm 12mm 16mm;@bottom-right{content:"Page " counter(page) " of " counter(pages);font:9px Arial,sans-serif;color:#555}}
body{font:11px Arial,Helvetica,sans-serif;color:#000;margin:24px auto;max-width:${wide ? 1040 : 720}px;padding:0 12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@media print{body{margin:0;padding:0;max-width:none}}
h1{font-size:20px;color:#1f3864;margin:0}
.head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin:3px 0 12px}
dl{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;margin:0}dt{color:#555}dd{margin:0;font-weight:700}
.unit{color:#555;white-space:nowrap}
h2{font-size:13px;color:#1f3864;margin:16px 0 6px;break-after:avoid}
table{width:100%;border-collapse:collapse}
thead{display:table-header-group}
th,td{border-bottom:1px solid #dfe4ec;padding:5px 6px;text-align:left;vertical-align:top}
th{background:#1f3864;color:#fff;vertical-align:bottom;font-size:${wide ? 9.5 : 11}px;line-height:1.25}
tr{break-inside:avoid}
td small{display:block;color:#555;font-size:9.5px;line-height:1.35;margin-top:2px}
/* the event name and its date line; the money columns only take what their figures need */
.wide td:nth-child(2){min-width:210px}
.wide td.n{white-space:nowrap}
.n{text-align:right;font-variant-numeric:tabular-nums}
td.nil{color:#8a93a1}
td.sum{font-weight:700;background:#f3f6fa}
.group td{font-weight:700;color:#1f3864;padding-top:12px;border-bottom:1.5px solid #1f3864;break-after:avoid}
.subtotal td{font-weight:700;background:#f3f6fa}
.total td,.total td.sum{font-weight:700;background:#dce6f1;border-top:2px solid #1f3864;border-bottom:2px solid #1f3864}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:0 24px;align-items:start}
.notes{margin:10px 0 0;padding:0;list-style:none;font-style:italic}
figure{margin:0;max-width:640px;break-inside:avoid}
.bar{display:grid;grid-template-columns:120px 1fr 130px;gap:8px;align-items:center;margin:1px 0}
.bar span{text-align:right}.bar i{display:block;height:10px}.bar u{display:block;height:10px;background:#1f3864}.bar b{font-weight:400}
.summary{display:flex;border:1px solid #1f3864;margin:0 0 10px;break-inside:avoid}
.summary div{flex:1;padding:6px 10px;border-left:1px solid #bfbfbf}.summary div:first-child{border-left:0}
.summary span{display:block;color:#555}.summary b{font-size:15px}
figure.graph{max-width:none;margin:0 0 6px;text-align:center}.graph svg{width:68%;height:auto}
.page{break-before:page}
/* the top padding is the room to sign above each line */
.sign{display:flex;justify-content:space-between;padding-top:70px;break-inside:avoid}
.sign div{width:220px;border-top:1px solid #000;padding-top:4px}
</style>
${sectionHtml(doc)}
${SIGN}
${(doc.tabs ?? []).map((t) => `<div class="page">${sectionHtml(t.doc)}</div>`).join('')}`;
}

/** Opens a print-ready page; the user picks "Save as PDF". Returns false if the pop-up was blocked. */
export function printPdf(doc: ReportDoc): boolean {
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.write(reportHtml(doc));
  w.document.close();
  w.focus();
  w.print();
  logExport(doc, 'pdf');
  return true;
}

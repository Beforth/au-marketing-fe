import { describe, it, expect } from 'vitest';
import { eventTotalCost, eventCostCategories, planTotal, differenceText, budgetPlanDoc, eventReportDoc, buildWorkbook, reportHtml, yearlyBudgetDoc, allEventsBudgetDoc, fyOf, quarterOf, cellValue, withEntryIds } from '../../lib/event-costs';

const base: any = {
  type: 'exhibition', space_booking_amount: 100, travel_cost: 10, hotel_cost: 20, banner_cost: 5,
  stall_vendors: [{ id: 1, name: 'A', amount: 50 }, { id: 2, name: 'B', amount: 999 }], stall_selected_vendor_id: 1,
  table_booking_total_cost: 7000, local_travel_entries: [{ amount: 3 }], gifting_entries: [{ amount: 2, count: 4 }],
};
const plan = { space_area: 36, space_rate: 12000, stall: 100, banner: 10, table: 500, people: 3, travel_hotel: 15000 };

describe('event costs', () => {
  it('counts only the selected stall vendor, plus banner', () => expect(eventTotalCost(base)).toBe(196));
  it('roadshow counts like an exhibition (booking, stall, banner); an old table cost counts only until a booking amount is entered', () => {
    expect(eventTotalCost({ ...base, type: 'roadshow' })).toBe(196);
    expect(eventTotalCost({ ...base, type: 'roadshow', space_booking_amount: 0 })).toBe(196 - 100 + 7000);
    expect(eventTotalCost({ ...base, space_booking_amount: 0 })).toBe(96); // an exhibition ignores the old table cost
  });
  it('plan: area x rate; travel & hotel is a flat budget', () => {
    expect(planTotal('exhibition', plan)).toBe(447110);
    expect(planTotal('roadshow', plan)).toBe(15610); // flat table booking + stall + banner + travel; no sq m
  });
  it('pairs planned with actual; travel and hotel are separate', () => {
    const cats = eventCostCategories({ ...base, budget_plan: plan });
    expect(cats.find((c) => c.label === 'Travel')).toMatchObject({ amount: 10, planned: 15000 });
    expect(cats.find((c) => c.label === 'Hotel & Accommodation')).toMatchObject({ amount: 20, planned: 0 });
    expect(differenceText(100, 150)).toBe('₹50 over budget');
  });
  it('food, exhibition supplies and other expense are counted and planned, for both event types', () => {
    const ev = { ...base, food_entries: [{ amount: 30 }, { amount: 20 }], supply_entries: [{ amount: 7 }], other_entries: [{ amount: 3 }], budget_plan: { food: 100, supplies: 50, other_expense: 10 } };
    const cats = eventCostCategories(ev);
    expect(cats.find((c) => c.label === 'Food')).toMatchObject({ amount: 50, planned: 100 });
    expect(cats.find((c) => c.label === 'Exhibition Supplies')).toMatchObject({ amount: 7, planned: 50 });
    expect(cats.find((c) => c.label === 'Other Expense')).toMatchObject({ amount: 3, planned: 10 });
    expect(eventTotalCost(ev)).toBe(196 + 60);
    expect(eventTotalCost({ ...ev, type: 'roadshow' })).toBe(196 + 60);
    expect(planTotal('roadshow', { food: 100, supplies: 50, other_expense: 10 })).toBe(160);
  });
  it('seminar: venue booking + lecturer expense, with stall and banner, no machines; labels follow the type', () => {
    const ev: any = { type: 'seminar', space_booking_amount: 500, banner_cost: 20, speaker_entries: [{ amount: 200 }, { amount: 100 }], food_entries: [{ amount: 50 }], supply_entries: [{ amount: 4 }],
      budget_plan: { seminar_booking: 600, speaker: 400, stall: 7, space_area: 99, space_rate: 99 } };
    const cats = eventCostCategories(ev);
    const labels = cats.map((c) => c.label);
    expect(labels).toEqual(expect.arrayContaining(['Venue Booking', 'Lecturer Expense', 'Stall Design', 'Banner Design', 'Seminar Supplies']));
    for (const gone of ['Space Booking', 'Table Booking', 'Machine Transportation', 'Exhibition Supplies']) expect(labels).not.toContain(gone);
    expect(cats.find((c) => c.label === 'Venue Booking')).toMatchObject({ amount: 500, planned: 600 });
    expect(cats.find((c) => c.label === 'Lecturer Expense')).toMatchObject({ amount: 300, planned: 400 });
    expect(planTotal('seminar', ev.budget_plan)).toBe(1007); // area x rate is ignored
    expect(eventCostCategories({ ...ev, type: 'roadshow' }).map((c) => c.label)).toEqual(expect.arrayContaining(['Table Booking', 'Machine Transportation', 'Roadshow Supplies']));
  });
});

const grid = async (doc: any) => {
  const wb = await buildWorkbook(doc, async () => 'data:image/png;base64,iVBORw0KGgo=');
  expect((await wb.xlsx.writeBuffer()).byteLength).toBeGreaterThan(1000);
  const ws = wb.worksheets[0];
  const rows: any[][] = [];
  ws.eachRow({ includeEmpty: true }, (r: any) => rows.push(Array.from(r.values).slice(1)));
  return { wb, ws, rows };
};

describe('exports', () => {
  const ev: any = { ...base, id: 1, name: 'Expo <1>', location: 'Mumbai', start_date: '2026-12-12', end_date: '2026-12-14', status: 'active' };
  it('budget plan: one sheet, live total and share formulas, two graphs beside the table', async () => {
    const { wb, ws, rows } = await grid(budgetPlanDoc(ev, plan));
    expect(wb.worksheets).toHaveLength(1);
    expect(ws.getImages()).toHaveLength(2);
    const total = rows.find((r) => r[1] === 'Total')!;
    expect(total[4]).toMatchObject({ result: planTotal('exhibition', plan) });
    expect(total[4].formula).toMatch(/^SUM\(E\d+:E\d+\)$/);
    const space = rows.find((r) => r[2] === 'Space Booking')!;
    expect(space[5].formula).toMatch(/^IF\(E\d+=0,0,E\d+\/E\d+\)$/);
  });
  it('PDF page escapes names; chart only with two or more amounts', () => {
    expect(reportHtml(budgetPlanDoc(ev, plan))).toContain('Expo &lt;1&gt;');
    expect(budgetPlanDoc(ev, { stall: 10 }).chart).toBeUndefined();
  });
  it('cost report says Over or Under in words', async () => {
    const doc = eventReportDoc({ ...ev, budget: 447110, budget_plan: plan });
    expect(doc.tables[0].rows.map((r) => cellValue(r[6]))).toContain('Under');
    await grid(doc);
  });
});

describe('event cost report', () => {
  const ev: any = {
    ...base, id: 1, name: 'Expo: A/B', location: 'Mumbai', start_date: '2026-11-19', end_date: '2026-11-30', status: 'active', budget: 0, budget_plan: plan,
    selected_employee_ids: [7], local_travel_entries: [{ note: 'Cab', amount: 3, employee_ids: [7] }],
    gifting_entries: [{ name: 'Pen', count: 4, amount: 2 }], space_booking_installments: [{ due_date: '2026-11-01', amount: 60, paid: true }],
  };
  const doc = eventReportDoc(ev, () => 'Asha');

  it('report has detail sheets for vehicles, food, supplies, other and speakers', () => {
    const withExtras: any = { ...ev, type: 'seminar', machine_transports: [{ vehicle: 'Truck', vehicle_number: 'MH12', machines: ['Lathe', 'Press'], from: 'A', to: 'B', amount: 5 }],
      food_entries: [{ note: 'Lunch', date: '2026-12-01', amount: 3 }], supply_entries: [{ note: 'Stands', amount: 2 }], other_entries: [{ note: 'Parking', amount: 1 }], speaker_entries: [{ name: 'Dr Rao', amount: 9 }] };
    const titles = eventReportDoc(withExtras).tables.map((t: any) => t.title);
    expect(titles).toEqual(expect.arrayContaining(['Machine Transportation', 'Food', 'Seminar Supplies', 'Other Expense', 'Lecturer Expense']));
    expect(eventReportDoc(withExtras).tables.find((t: any) => t.title === 'Machine Transportation')!.rows[0][2]).toBe('Lathe, Press');
  });
  it('has a safe, readable file name and two graphs; no graph when nothing is spent', () => {
    expect(doc.fileName).toMatch(/^Exhibition Cost Report - Expo A B - 19 Nov 2026$/);
    expect(doc.graphs!.map((g) => g.series.length)).toEqual([2, 1, 3]);
    const unspent = eventReportDoc({ ...ev, space_booking_amount: 0, travel_cost: 0, hotel_cost: 0, banner_cost: 0, stall_vendors: [], local_travel_entries: [], gifting_entries: [] });
    expect(unspent.graphs).toEqual([]);
  });
  it('Excel has Summary, Graphs and Details tabs with formulas on the right cells', async () => {
    const wb = await buildWorkbook(doc, async () => 'data:image/png;base64,iVBORw0KGgo=');
    expect(wb.worksheets.map((w: any) => w.name)).toEqual(['Summary', 'Graphs', 'Details']);
    expect(wb.getWorksheet('Graphs').getImages()).toHaveLength(3);
    const find = (ws: any, col: number, text: string) => { let at = 0; ws.eachRow((r: any, n: number) => { if (!at && r.getCell(col).value === text) at = n; }); return at; };
    const summary = wb.getWorksheet('Summary');
    const total = find(summary, 2, 'Total');
    expect(total).toBeGreaterThan(0);
    expect(summary.getCell(find(summary, 2, 'Spent'), 3).value.formula).toBe(`E${total}`);
    const details = wb.getWorksheet('Details');
    const pen = find(details, 1, 'Pen');
    expect(details.getCell(pen, 4).value.formula).toBe(`B${pen}*C${pen}`);
    expect(details.getCell(pen + 1, 4).value.formula).toBe(`SUM(D${pen}:D${pen})`);
    expect((await wb.xlsx.writeBuffer()).byteLength).toBeGreaterThan(1000);
  });
  it('PDF is landscape: summary, table, graphs, details, sign-off', () => {
    const html = reportHtml(doc);
    const order = ['class="summary"', '<table', '<svg', 'Local Travel Expenses', 'Asha', 'Approved by'].map((t) => html.indexOf(t));
    expect(html).toContain('size:A4 landscape');
    expect(order.every((n, i) => n > (order[i - 1] ?? 0))).toBe(true);
  });
});

describe('yearly exhibition budget', () => {
  const mk = (id: number, start: string, extra: object): any => ({ id, name: `Expo ${id}`, type: 'exhibition', location: 'Pune', start_date: start, end_date: start, budget: 0, total_spent: 999, ...extra });
  const events = [mk(1, '2026-11-01', { budget_plan: plan }), mk(2, '2027-01-05', { budget: 1000 }), mk(3, '2026-11-02', {})];
  const doc = yearlyBudgetDoc(events);

  it('financial year and quarters run April to March', () => {
    expect(fyOf('2027-03-31')).toBe('2026-27');
    expect(fyOf('2027-04-01')).toBe('2027-28');
    expect(['2026-04-01', '2026-09-30', '2026-10-01', '2027-01-01'].map((d) => quarterOf(d).n)).toEqual([1, 2, 3, 4]);
  });
  it('totals planned budgets only, never actual spend, and notes what is missing', () => {
    expect(doc.title).toBe('Exhibition Budget: FY 2026-27');
    expect(cellValue(doc.tables[0].total![17])).toBe(448110);
    expect(doc.tables[0].rows.map((r) => r[2])).toEqual(['Expo 1', 'Expo 2']);
    expect(doc.tables[3].title).toContain('Budget pending: 1 exhibition,');
    expect(doc.tables[3].rows[0][0]).toBe('Expo 3');
    expect(doc.audit!.event_ids).toEqual([1, 3, 2]); // the pending one is still part of the export
    expect(doc.notes[0]).toContain('Expo 2');
    expect(doc.tables[1].rows.map((r) => [r[0], cellValue(r[1]), cellValue(r[r.length - 1])])).toEqual([['Q3', 1, 447110], ['Q4', 1, 1000]]);
    expect(doc.chart!.bars.reduce((s, b) => s + b.amount, 0)).toBe(448110);
  });
  it('one tab per event with a plan, with safe and unique names', async () => {
    const long = { name: `It's [A/B]: ${'x'.repeat(40)}`, budget_plan: plan };
    const { wb } = await grid(yearlyBudgetDoc([mk(1, '2026-11-01', long), mk(2, '2026-11-02', long), mk(3, '2026-11-03', {})]));
    const names = wb.worksheets.map((w: any) => w.name);
    expect(names).toHaveLength(4); // the summary, the graphs and two events; the one without a plan is only in the summary
    expect(new Set(names).size).toBe(4);
    names.forEach((n: string) => expect(n).toMatch(/^[^[\]:*?/\\]{1,31}$/));
  });
  it('Excel formulas point at the right cells', async () => {
    const { ws } = await grid(doc);
    let header = 0;
    ws.eachRow((r: any, n: number) => { if (!header && r.getCell(1).value === 'No.') header = n; });
    const first = header + 1, last = header + 2;
    expect((ws.getCell(first, 18).value as any).formula).toBe(`SUM(G${first}:Q${first})`);
    expect((ws.getCell(last + 1, 18).value as any).formula).toBe(`SUM(R${first}:R${last})`);
    const quarter = last + 5; // blank row, title, header, first quarter
    expect((ws.getCell(quarter, 18).value as any).formula).toBe(`SUMIF($B$${first}:$B$${last},$C${quarter},R$${first}:R$${last})`);
    expect(ws.getCell(quarter, 3).value).toBe('Q3');
    expect(ws.pageSetup.printTitlesRow).toBe(`${header}:${header}`);
  });
  it('roadshow and seminar get their own combined budget with their own columns', () => {
    const rs = yearlyBudgetDoc([{ ...mk(7, '2026-11-01', { budget_plan: { table: 40, food: 10 } }), type: 'roadshow' }], 'roadshow');
    expect(rs.title).toBe('Roadshow Budget: FY 2026-27');
    expect(rs.tables[0].columns).toEqual(expect.arrayContaining(['Table Booking', 'Stall Design', 'Machine Transportation', 'Roadshow Supplies']));
    expect(rs.tables[0].columns).not.toContain('Space Booking');
    expect(cellValue(rs.tables[0].total![rs.tables[0].columns.length - 1])).toBe(50);
    const sem = yearlyBudgetDoc([{ ...mk(8, '2026-11-01', { budget_plan: { seminar_booking: 600, speaker: 400 } }), type: 'seminar' }], 'seminar');
    expect(sem.title).toBe('Seminar Budget: FY 2026-27');
    expect(sem.tables[0].columns).toEqual(expect.arrayContaining(['Venue Booking', 'Lecturer Expense', 'Seminar Supplies']));
    expect(cellValue(sem.tables[0].total![sem.tables[0].columns.length - 1])).toBe(1000);
  });
  it('PDF groups by quarter with subtotals and a sign-off', () => {
    const html = reportHtml(doc);
    expect(html).toContain('Q3 (Oct–Dec 2026)');
    expect(html).toContain('Q4 subtotal');
    expect(html).not.toContain('>0</td>'); // empty amounts are a dash everywhere, totals included
    expect(html).toMatch(/Q3 subtotal<\/td><td class="n">4,32,000/); // each cost item has its own subtotal
    expect(html).toContain('Approved by');
    expect(html.split('Budget pending: ')[0]).not.toContain('<th>From</th>'); // the main table shows dates under the name
  });
});

describe('budget of all events', () => {
  const mk = (id: number, type: string, start: string, extra: object): any => ({ id, name: `Event ${id}`, type, location: 'Pune', start_date: start, end_date: start, budget: 0, ...extra });
  const events = [
    mk(1, 'exhibition', '2027-04-10', { budget_plan: { stall: 100, supplies: 20 } }), mk(2, 'exhibition', '2027-07-10', { budget: 50 }), mk(3, 'exhibition', '2027-07-11', {}),
    mk(4, 'seminar', '2027-07-12', { budget_plan: { seminar_booking: 600, speaker: 400, supplies: 5 } }), mk(5, 'roadshow', '2026-07-12', { budget_plan: { table: 9 } }),
  ];
  const doc = allEventsBudgetDoc(events, '2027-28');
  const total = (t: number) => doc.tables[t].total!.map(cellValue);

  it('adds up the same total by type, quarter and cost item, for one year only', () => {
    expect(total(0)).toEqual(['', 'Total', 4, 3, 1, 1175, 1]);
    expect(total(1)).toEqual(['Total', 170, 0, 1005, 1175]);
    for (const t of [1, 2]) for (const col of [1, 2, 3, 4]) expect(doc.tables[t].rows.reduce((s, r) => s + Number(cellValue(r[col]) || 0), 0)).toBe(total(t)[col]);
    expect(doc.tables[2].rows.find((r) => r[0] === 'Event supplies')!.map(cellValue)).toEqual(['Event supplies', 20, 0, 5, 25]);
  });
  it('Excel: a Summary tab and one tab per type with events; links point at the right columns', async () => {
    const { wb } = await grid(doc);
    expect(wb.worksheets.map((w: any) => w.name)).toEqual(['Summary', 'Exhibitions', 'Seminars']);
    for (const tab of ['Exhibitions', 'Seminars']) {
      const link = doc.tables[0].rows.find((r) => r[1] === tab)![5] as any;
      const col = link.formula.match(/!\$([A-Z]+):\$[A-Z]+\)$/)[1];
      let found: any;
      wb.getWorksheet(tab).eachRow((r: any) => { if (r.getCell('C').value === 'Grand Total') found = r.getCell(col).value.result; });
      expect(found).toBe(link.result);
    }
  });
  it('PDF: the overview and its sign-off first, then each type on its own page', () => {
    const html = reportHtml(doc);
    const order = ['Events Budget: FY 2027-28</h1>', 'By quarter', 'Approved by', 'Exhibition Budget', 'Seminar Budget'].map((t) => html.indexOf(t));
    expect(order.every((n, i) => n > (order[i - 1] ?? 0))).toBe(true);
    expect(html.match(/Approved by/g)).toHaveLength(1);
  });
});

describe('withEntryIds', () => {
  it('keeps proof links: old entries take their position, existing ids survive a reorder', () => {
    const ids = (entries: object[]) => withEntryIds({ local_travel_entries: entries } as any).local_travel_entries.map((e) => e.id);
    expect(ids([{ note: 'a' }, { note: 'b' }])).toEqual([0, 1]);
    expect(ids([{ note: 'b', id: 1 }])).toEqual([1]);
  });

  it('adds trips and hotel stays: final billed amount wins over room totals', () => {
    const ev: any = { ...base, travel_cost: 0, hotel_cost: 0, travel_trips: [{ amount: 4000 }, { amount: 1000 }],
      hotel_stays: [{ rooms: [{ rate: 3000, nights: 2 }, { rate: 4000, nights: 1 }], final_amount: 0 }, { rooms: [{ rate: 100, nights: 1 }], final_amount: 900 }] };
    const cats = eventCostCategories(ev);
    expect(cats.find((c) => c.label === 'Travel')!.amount).toBe(5000);
    expect(cats.find((c) => c.label === 'Hotel & Accommodation')!.amount).toBe(10000 + 900);
  });
  it('an old hotel (name + employees) shows as the first stay', () => {
    const out: any = withEntryIds({ ...base, hotel_name: 'Taj', hotel_employee_ids: [5, 6] });
    expect(out.hotel_stays).toMatchObject([{ id: 1, name: 'Taj', rooms: [{ id: 1, employee_ids: [5, 6], rate: 0, nights: 0 }] }]);
    expect(withEntryIds({ ...base, hotel_name: '', hotel_employee_ids: [] } as any).hotel_stays).toEqual([]);
  });
});

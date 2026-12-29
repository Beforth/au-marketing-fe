/**
 * Job details (what is filled for each equipment on a work order). The lines, usual values, documentation text and sign-off
 * come from the work order format chosen for the job (Settings -> Work order formats); the values are saved as `spec` on the job.
 * Pure helpers only, so they can be tested.
 */
import type { WoFormatDefinition, WoFormatField, WoFormatSize, WorkOrderFormat, WoLayout, WoLayoutRow } from './marketing-api';

export type JobSpec = Record<string, string | number | boolean | null>;

/** Keys every job has, whatever its format. `filled` is worked out when the job is saved, so the order page can show the status. */
export const HEADER_KEYS = ['format_id', 'filled', 'equipment_no', 'extra_instruction', 'size_label'] as const; // delivery date and FAT belong to the work order, not the job

/** size_label value meaning "not a standard size": the size lines stay open for typing. */
export const ODD_SIZE = '__odd';

/**
 * A line shows only when its "show only if" matches (e.g. HMI only for PLC based). Pass the format's lines (allFields) so a line whose
 * parent line is itself hidden stays hidden too (e.g. wooden box lines when export packaging is No).
 */
export const isVisible = (f: WoFormatField, spec: JobSpec, all?: WoFormatField[], depth = 0): boolean => {
  if (!f.show_if) return true;
  if (spec[f.show_if.key] !== f.show_if.equals) return false;
  const parent = all && depth < 5 ? all.find((x) => x.key === f.show_if!.key) : undefined;
  return !parent || isVisible(parent, spec, all, depth + 1);
};

export const allFields = (def: WoFormatDefinition): WoFormatField[] => def.sections.flatMap((s) => s.fields);

/** The "Options and packaging" section of a format is asked once for the whole work order, not on each job. */
// an older copy of a format has no `scope` mark, so the section is also recognised by its name
export const isWoSection = (s: { scope?: string; title?: string }) => s.scope === 'work_order' || ['options and packaging', 'packaging'].includes((s.title ?? '').trim().toLowerCase());
export const jobSections = (def: WoFormatDefinition) => def.sections.filter((s) => !isWoSection(s));
const woFieldList = (def: WoFormatDefinition): WoFormatField[] => def.sections.filter(isWoSection).flatMap((s) => s.fields);
/** True when this format has lines that are asked at the work order level. */
export const hasWoSection = (def: WoFormatDefinition) => woFieldList(def).length > 0;

/** The work order level lines of several jobs' formats put together (a line used by two formats is asked once), in the order they first appear. */
export function unionWoFields(defs: WoFormatDefinition[]): WoFormatField[] {
  const seen = new Set<string>();
  const out: WoFormatField[] = [];
  for (const d of defs) for (const f of woFieldList(d)) if (!seen.has(f.key)) { seen.add(f.key); out.push(f); }
  return out;
}

/** Required work order lines that are still empty (a hidden line, e.g. hooter connectivity when there is no hooter, does not count). */
export function missingWoFields(fields: WoFormatField[], values: JobSpec): string[] {
  return fields.filter((f) => f.required && f.type !== 'yesno' && isVisible(f, values, fields) && isEmpty(values[f.key])).map((f) => f.label);
}

/** A job's details with the work order's options and packaging answers added (only the lines this job's format has), for printing. */
export function withWoOptions(def: WoFormatDefinition, spec: JobSpec, options: JobSpec | null | undefined): JobSpec {
  if (!options) return spec;
  const out = { ...spec };
  for (const f of woFieldList(def)) if (options[f.key] !== undefined) out[f.key] = options[f.key];
  return out;
}

/** The usual values of a format, for every line that has one. */
export function formatDefaults(def: WoFormatDefinition): JobSpec {
  const out: JobSpec = {};
  for (const f of allFields(def)) if (f.default !== undefined) out[f.key] = f.default;
  return out;
}

/** What the user has typed wins; anything not set yet gets the format's usual value. */
export const withFormatDefaults = (def: WoFormatDefinition, spec: JobSpec | undefined | null): JobSpec => ({ ...formatDefaults(def), ...(spec ?? {}) });

/** Keep only values that belong to the format (and are visible), so old or hidden values do not save or print. */
export function cleanSpec(def: WoFormatDefinition, spec: JobSpec): JobSpec {
  const out: JobSpec = {};
  for (const k of HEADER_KEYS) if (spec[k] !== undefined) out[k] = spec[k];
  const all = allFields(def);
  const woKeys = new Set(woFieldList(def).map((f) => f.key)); // these belong to the work order, not the job
  for (const f of all) if (!woKeys.has(f.key) && isVisible(f, spec, all) && spec[f.key] !== undefined) out[f.key] = spec[f.key];
  return out;
}

/** The model name, built from the standard size and the MOC, e.g. AP_SA_HC-6.0_V03. Empty until both are known. */
export function modelName(def: WoFormatDefinition, spec: JobSpec): string {
  const size = standardSize(def, spec);
  const moc = String(spec.moc ?? '');
  const variant = moc.replace(/\D/g, '');
  if (!def.model_template || !size?.code || !variant) return '';
  return def.model_template.replace('{size_code}', size.code).replace('{variant}', variant);
}

/** The standard size picked on the job, if any. */
export const standardSize = (def: WoFormatDefinition, spec: JobSpec): WoFormatSize | undefined =>
  spec.size_label && spec.size_label !== ODD_SIZE ? def.sizes?.rows.find((r) => r.label === spec.size_label) : undefined;

const fillKeys = (f: WoFormatField): string[] => Object.values(f.fills ?? {}).flatMap((v) => Object.keys(v));
const fillsNothing = (f: WoFormatField, value: unknown): boolean => !!f.fills && !!value && !Object.values(f.fills[String(value)] ?? {}).some(Boolean);

/**
 * Lines the person cannot type: the ones a dropdown fills (the inner and outer body come from the model), and, while a standard size is picked,
 * the lines that size fills plus the model name built from it. "Odd size" opens the size lines (and the model name) for typing.
 */
export const lockedKeys = (def: WoFormatDefinition, spec: JobSpec): string[] => {
  const size = standardSize(def, spec);
  const fromChoice = allFields(def).flatMap((f) => (fillsNothing(f, spec[f.key]) ? [] : fillKeys(f)));
  const noVariant = !!spec.moc && !String(spec.moc).match(/\d/); // "Other" MOC: no model code to build, so the name is typed
  const fromSize = size ? [...Object.keys(size.values), ...(def.model_template && !noVariant ? ['model'] : [])] : [];
  return Array.from(new Set([...fromChoice, ...fromSize]));
};

/** Everything that changes when one line is set: the value, what a dropdown choice also fills (e.g. MOC fills the bodies), and the model name. */
export function setLine(def: WoFormatDefinition, spec: JobSpec, key: string, value: string | number | boolean | null): JobSpec {
  const field = allFields(def).find((f) => f.key === key);
  const next: JobSpec = { ...spec, [key]: value, ...(field?.fills && typeof value === 'string' ? field.fills[value] ?? {} : {}) };
  // a choice that fills nothing ("Other"): drop what the earlier choice filled, so it is typed afresh
  if (field && value !== spec[key] && fillsNothing(field, value)) [...fillKeys(field), 'model'].forEach((k) => { next[k] = ''; });
  const model = modelName(def, next);
  return model ? { ...next, model } : next;
}

/** Picking a standard size fills its lines (capacity, sizes, trays) and the model name. Picking "odd size" only unlocks them. */
export function setSize(def: WoFormatDefinition, spec: JobSpec, label: string): JobSpec {
  const size = def.sizes?.rows.find((r) => r.label === label);
  const next: JobSpec = { ...spec, size_label: size ? size.label : ODD_SIZE, ...(size?.values ?? {}) };
  const model = modelName(def, next);
  return model ? { ...next, model } : next;
}

const isEmpty = (v: unknown) => v === undefined || v === null || String(v).trim() === '';

/** Required lines that are still empty. Yes/No lines always count as answered. */
export function missingFields(def: WoFormatDefinition, spec: JobSpec): string[] {
  const all = allFields(def);
  const woKeys = new Set(woFieldList(def).map((f) => f.key));
  return all.filter((f) => !woKeys.has(f.key) && f.required && f.type !== 'yesno' && isVisible(f, spec, all) && isEmpty(spec[f.key])).map((f) => f.label);
}

/** How much of the work is done: the required lines that are filled, out of the required lines that apply to this job. 100 when nothing is required. */
export function progress(def: WoFormatDefinition, spec: JobSpec): { done: number; total: number; percent: number } {
  const all = allFields(def);
  const woKeys = new Set(woFieldList(def).map((f) => f.key));
  const req = all.filter((f) => !woKeys.has(f.key) && f.required && f.type !== 'yesno' && isVisible(f, spec, all));
  const done = req.filter((f) => !isEmpty(spec[f.key])).length;
  return { done, total: req.length, percent: req.length === 0 ? 100 : Math.round((done / req.length) * 100) };
}

/** The order page only has the saved details (not the format), so completeness is stored with them when saved. */
export const hasAnyDetails = (spec: JobSpec | undefined | null) => Object.keys(spec ?? {}).some((k) => k !== 'format_id');
export const isFilled = (spec: JobSpec | undefined | null) => spec?.filled === true;

/** Formats that fit an equipment, e.g. both Hot Air Oven formats. */
export const formatsFor = (formats: WorkOrderFormat[], equipment: string) => formats.filter((f) => f.equipment.trim().toLowerCase() === equipment.trim().toLowerCase());

export const valueText = (f: WoFormatField, v: unknown): string => {
  if (f.type === 'yesno') return v ? 'Yes' : 'No';
  if (isEmpty(v)) return '';
  return f.unit ? `${v} ${f.unit}` : String(v);
};

/**
 * The documentation lines that apply to this job. A line may start with [key=value] to show only when that line has that value
 * (e.g. [technology=RHS system] ...). A line that mentions a line which is hidden for this job (e.g. {calibration_hours} under the client's PQ scope) is left out.
 */
export function docLines(def: WoFormatDefinition, spec: JobSpec): string[] {
  const all = allFields(def);
  const out: string[] = [];
  for (const raw of def.documentation) {
    const m = /^\[([a-z0-9_]+)=([^\]]*)\]\s*/.exec(raw);
    if (m && String(spec[m[1]] ?? '') !== m[2]) continue;
    const line = m ? raw.slice(m[0].length) : raw;
    const hidden = slotKeys(line).some((k) => { const f = all.find((x) => x.key === k); return !!f && !isVisible(f, spec, all); });
    if (!hidden) out.push(fillLine(line, spec));
  }
  return out;
}

/** Fills {key} in a documentation line from the job's values, e.g. "{probes} probes" becomes "8 probes". An empty value stays visible as ___. */
export const fillLine = (line: string, spec: JobSpec): string => line.replace(/\{([a-z0-9_]+)\}/g, (_, k) => (isEmpty(spec[k]) ? '___' : String(spec[k])));

export interface PrintModel {
  sections: { title: string; rows: [string, string][] }[];
  documentation: string[];
  instructions: string[];
  signoff: { role: string; name: string; title: string }[];
}

/** Everything the printed work order shows, from the format and the job's values. */
export function printModel(def: WoFormatDefinition, spec: JobSpec): PrintModel {
  const s = withFormatDefaults(def, spec);
  return {
    sections: def.sections
      .map((sec) => ({ title: sec.title, rows: sec.fields.filter((f) => isVisible(f, s, allFields(def))).map((f): [string, string] => [f.label, valueText(f, s[f.key])]) }))
      .filter((sec) => sec.rows.length > 0),
    documentation: docLines(def, s),
    instructions: [...def.instructions, ...(isEmpty(s.extra_instruction) ? [] : [String(s.extra_instruction)])],
    signoff: [], // names come from approvals (HRMS approval template), not from the format
  };
}

// ---------------------------------------------------------------- page grid (the printed work order)

export interface LayoutPart { text: string; bold: boolean }
export interface LayoutCellModel { span: number; parts: LayoutPart[]; empty: boolean }
export type LayoutRowModel =
  | { k: 'head'; parts: LayoutPart[] }
  | { k: 'banner'; parts: LayoutPart[] }
  | { k: 'cells'; cells: LayoutCellModel[] }
  | { k: 'list'; title: string; items: string[] };
export interface LayoutModel { cols: number; widths: number[]; rows: LayoutRowModel[] }

const SLOT = /\{([a-z0-9_]+)\}/g;
const slotKeys = (text: string): string[] => Array.from(text.matchAll(SLOT), (m) => m[1]);

/** The grid of a format. Formats made before grids existed (or by hand) get one built from their sections: a heading, then three cells a row. */
export function effectiveLayout(def: WoFormatDefinition): WoLayout {
  const cols = def.layout?.cols ?? 3;
  const rows: WoLayoutRow[] = def.layout ? [...def.layout.rows] : [];
  const cellRows = (keys: string[]): WoLayoutRow[] => {
    const out: WoLayoutRow[] = [];
    for (let i = 0; i < keys.length; i += cols) out.push({ k: 'cells', cells: keys.slice(i, i + cols).map((k) => ({ span: 1, text: `${allFields(def).find((f) => f.key === k)?.label ?? k}: {${k}}` })) });
    return out;
  };
  if (!def.layout) {
    for (const sec of def.sections) rows.push({ k: 'head', text: sec.title }, ...cellRows(sec.fields.map((f) => f.key)));
    rows.push({ k: 'list', title: 'Documentation', source: 'documentation' }, { k: 'list', title: 'Special Instruction', source: 'instructions' });
    return { cols, rows };
  }
  // lines added after the grid was made still print: they go under "Other details", before the lists
  const placed = new Set<string>();
  for (const r of rows) {
    if (r.k === 'cells') r.cells.forEach((c) => slotKeys(c.text).forEach((k) => placed.add(k)));
    else if (r.k !== 'list') slotKeys(r.text).forEach((k) => placed.add(k));
  }
  [...def.documentation, ...def.instructions].forEach((l) => slotKeys(l).forEach((k) => placed.add(k)));
  const rest = allFields(def).filter((f) => !placed.has(f.key)).map((f) => f.key);
  if (rest.length) {
    const at = rows.findIndex((r) => r.k === 'list');
    rows.splice(at < 0 ? rows.length : at, 0, { k: 'head', text: 'Other details' }, ...cellRows(rest));
  }
  return { cols, widths: def.layout.widths, rows };
}

/** The grid with the job's values filled in; cells of lines that do not apply (hidden by "show only when") are left out. */
export function layoutModel(def: WoFormatDefinition, spec: JobSpec): LayoutModel {
  const s = withFormatDefaults(def, spec);
  const lay = effectiveLayout(def);
  const every = allFields(def);
  const fields = new Map(every.map((f) => [f.key, f]));
  const applies = (text: string) => { const k = slotKeys(text)[0]; if (!k) return true; const f = fields.get(k); return !!f && isVisible(f, s, every); };
  const parts = (text: string): LayoutPart[] => {
    const out: LayoutPart[] = []; let last = 0;
    for (const m of text.matchAll(SLOT)) {
      if (m.index! > last) out.push({ text: text.slice(last, m.index), bold: false });
      const f = fields.get(m[1]);
      const v = f && isVisible(f, s, every) ? valueText(f, s[m[1]]) : '';
      if (v) out.push({ text: v, bold: true });
      last = m.index! + m[0].length;
    }
    if (last < text.length) out.push({ text: text.slice(last), bold: false });
    return out;
  };
  const rows: LayoutRowModel[] = [];
  for (const r of lay.rows) {
    if (r.k === 'head' || r.k === 'banner') {
      if (r.k === 'head') rows.push({ k: 'head', parts: [{ text: r.text, bold: true }] });
      else if (applies(r.text)) rows.push({ k: 'banner', parts: parts(r.text) });
    }
    else if (r.k === 'list') {
      const items = r.source === 'documentation' ? docLines(def, s) : [...def.instructions, ...(isEmpty(s.extra_instruction) ? [] : [String(s.extra_instruction)])];
      rows.push({ k: 'list', title: r.title, items });
    } else if (r.k === 'cells') {
      const cells = r.cells.filter((c) => applies(c.text));
      if (!cells.length) continue;
      const total = cells.reduce((n, c) => n + c.span, 0);
      if (total < lay.cols) cells[cells.length - 1] = { ...cells[cells.length - 1], span: cells[cells.length - 1].span + lay.cols - total };
      rows.push({ k: 'cells', cells: cells.map((c) => ({ span: c.span, parts: parts(c.text), empty: !c.text.trim() })) });
    }
  }
  return { cols: lay.cols, widths: lay.widths?.length === lay.cols ? lay.widths : Array(lay.cols).fill(100 / lay.cols), rows };
}

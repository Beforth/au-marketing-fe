import { describe, it, expect } from 'vitest';
import { layoutModel, effectiveLayout, ODD_SIZE, allFields, cleanSpec, docLines, fillLine, formatDefaults, formatsFor, isFilled, isVisible, lockedKeys, missingFields, modelName, printModel, progress, setLine, setSize, withFormatDefaults, hasWoSection, unionWoFields, missingWoFields, withWoOptions } from '../../lib/job-spec';
import type { WoFormatDefinition, WorkOrderFormat } from '../../lib/marketing-api';

const def: WoFormatDefinition = {
  sections: [
    { title: 'Specifications', fields: [
      { key: 'capacity', label: 'Capacity', type: 'text', required: true, unit: 'Ltr' },
      { key: 'accuracy', label: 'Accuracy', type: 'text', default: '± 1°C' },
    ] },
    { title: 'Controls', fields: [
      { key: 'control', label: 'Controlling system', type: 'select', options: ['PLC Based', 'NPLC Based'], default: 'PLC Based' },
      { key: 'hmi', label: 'HMI', type: 'text', required: true, show_if: { key: 'control', equals: 'PLC Based' } },
      { key: 'gsm', label: 'GSM system', type: 'yesno', default: false, required: true },
    ] },
  ],
  documentation: ['Validation for {validation_hours} hours.'],
  instructions: ['Target date is committed.'],
  signoff: [{ role: 'Prepared by', name: 'A', title: 'Sales' }],
};

describe('job-spec (format driven)', () => {
  it('usual values fill in, typed values win', () => {
    expect(formatDefaults(def)).toEqual({ accuracy: '± 1°C', control: 'PLC Based', gsm: false });
    expect(withFormatDefaults(def, { accuracy: '± 0.5°C' }).accuracy).toBe('± 0.5°C');
  });
  it('lists required lines still empty, and hidden lines are not required', () => {
    expect(missingFields(def, withFormatDefaults(def, {}))).toEqual(['Capacity', 'HMI']);
    expect(missingFields(def, withFormatDefaults(def, { capacity: '200', hmi: '4.3"' }))).toEqual([]);
    expect(missingFields(def, withFormatDefaults(def, { capacity: '200', control: 'NPLC Based' }))).toEqual([]);
  });
  it('drops hidden and unknown values when saving', () => {
    const out = cleanSpec(def, { capacity: '200', control: 'NPLC Based', hmi: 'X', old_field: 'gone', format_id: 3 });
    expect(out).toEqual({ capacity: '200', control: 'NPLC Based', format_id: 3 });
  });
  it('fills {placeholders} in documentation lines', () => {
    expect(fillLine('Probes: {probes}', { probes: '8' })).toBe('Probes: 8');
    expect(fillLine('Probes: {probes}', {})).toBe('Probes: ___');
  });
  it('print model shows units, Yes/No, hidden lines left out, extra instruction added', () => {
    const m = printModel(def, { capacity: '358', control: 'NPLC Based', validation_hours: '24', extra_instruction: 'Pack carefully' });
    expect(m.sections[0].rows).toContainEqual(['Capacity', '358 Ltr']);
    expect(m.sections[1].rows.map((r) => r[0])).toEqual(['Controlling system', 'GSM system']);
    expect(m.sections[1].rows).toContainEqual(['GSM system', 'No']);
    expect(m.documentation).toEqual(['Validation for 24 hours.']);
    expect(m.instructions).toEqual(['Target date is committed.', 'Pack carefully']);
  });
  it('matches formats to equipment by name, and reads the saved filled flag', () => {
    const fs = [{ id: 1, equipment: 'Hot Air Oven' }, { id: 2, equipment: 'hot air oven ' }, { id: 3, equipment: 'BOD Incubator' }] as WorkOrderFormat[];
    expect(formatsFor(fs, 'Hot Air Oven').map((f) => f.id)).toEqual([1, 2]);
    expect(isFilled({ filled: true })).toBe(true);
    expect(isFilled({})).toBe(false);
  });

  it('MOC fills the bodies, a standard size fills capacity, sizes and trays, and the model name follows both', () => {
    const d: WoFormatDefinition = {
      sections: [{ title: 'S', fields: [
        { key: 'capacity', label: 'Capacity', type: 'text' }, { key: 'model', label: 'Model', type: 'text' },
        { key: 'moc', label: 'MOC', type: 'select', options: ['AP_01', 'AP_03'], fills: { AP_01: { inner_body: 'SS 304 Matt Finish', outer_body: 'G.I.' }, AP_03: { inner_body: 'SS 304 Matt Finish', outer_body: 'SS 304 Matt Finish' } } },
        { key: 'inner_body', label: 'Inner', type: 'text' }, { key: 'outer_body', label: 'Outer', type: 'text' },
      ] }],
      documentation: [], instructions: [], signoff: [], model_template: 'AP_SA_HC-{size_code}_V{variant}',
      sizes: { keys: ['capacity'], rows: [{ label: '600 Ltr', code: '6.0', values: { capacity: '600' } }] },
    };
    let spec = setSize(d, {}, '600 Ltr');
    expect(spec.capacity).toBe('600');
    expect(modelName(d, spec)).toBe(''); // no MOC yet
    spec = setLine(d, spec, 'moc', 'AP_03');
    expect(spec.outer_body).toBe('SS 304 Matt Finish');
    expect(spec.model).toBe('AP_SA_HC-6.0_V03');
    expect(setLine(d, spec, 'moc', 'AP_01').model).toBe('AP_SA_HC-6.0_V01');
    expect(lockedKeys(d, spec).sort()).toEqual(['capacity', 'inner_body', 'model', 'outer_body']); // size lines, the model name and the bodies cannot be typed
    expect(lockedKeys(d, setSize(d, spec, ODD_SIZE)).sort()).toEqual(['inner_body', 'outer_body']); // odd size opens the size lines and the model name; the bodies still follow the model
    expect(setSize(d, spec, ODD_SIZE).capacity).toBe('600');
  });

  it('draws the page grid: cells of hidden lines drop out and the last cell fills the row; added lines still print', () => {
    const d: WoFormatDefinition = {
      sections: [{ title: 'S', fields: [
        { key: 'control', label: 'Control', type: 'select', options: ['PLC (AB)', 'Eva-t'], default: 'PLC (AB)' },
        { key: 'hmi', label: 'HMI', type: 'text', default: '4.3"', show_if: { key: 'control', equals: 'PLC (AB)' } },
        { key: 'soft', label: 'Software', type: 'text', default: 'SIS' },
        { key: 'extra', label: 'Added later', type: 'text', default: 'x' },
      ] }],
      documentation: ['Control is {control}'], instructions: [], signoff: [],
      layout: { cols: 3, rows: [
        { k: 'banner', text: 'Controlling System: {control}' },
        { k: 'cells', cells: [{ span: 1, text: 'HMI: {hmi}' }, { span: 1, text: 'Software: {soft}' }, { span: 1, text: '' }] },
        { k: 'list', title: 'Documentation', source: 'documentation' },
      ] },
    };
    const plc = layoutModel(d, {});
    expect(plc.rows[0]).toMatchObject({ k: 'banner' });
    expect((plc.rows[1] as any).cells.map((c: any) => c.span)).toEqual([1, 1, 1]);
    const eva = layoutModel(d, { control: 'Eva-t' });
    expect((eva.rows[1] as any).cells.map((c: any) => [c.span, c.parts.map((p: any) => p.text).join('')])).toEqual([[1, 'Software: SIS'], [2, '']]); // HMI cell dropped, last cell widened
    expect(effectiveLayout(d).rows.some((r) => r.k === 'head' && r.text === 'Other details')).toBe(true); // 'extra' is not in the grid
    expect((layoutModel(d, {}).rows.find((r) => r.k === 'list') as any).items).toEqual(['Control is PLC (AB)']);
  });

  it('a line under a hidden line stays hidden; documentation lines can depend on a line or a value', () => {
    const d: WoFormatDefinition = {
      sections: [{ title: 'S', fields: [
        { key: 'export', label: 'Export packaging', type: 'yesno', default: false },
        { key: 'wood', label: 'Wooden box', type: 'yesno', default: true, show_if: { key: 'export', equals: true } },
        { key: 'crate', label: 'Crate', type: 'number', required: true, show_if: { key: 'wood', equals: true } },
        { key: 'pq', label: 'PQ', type: 'select', options: ['Aurole scope', 'Client/Distributor scope'], default: 'Aurole scope' },
        { key: 'cal', label: 'Calibration', type: 'number', default: 1, show_if: { key: 'pq', equals: 'Aurole scope' } },
        { key: 'tech', label: 'Tech', type: 'select', options: ['Conventional system', 'RHS system'] },
      ] }],
      documentation: ['Always', 'Calibration for {cal} hour(s).', '[tech=RHS system] RHS only', '[tech=Conventional system] Conventional only'],
      instructions: [], signoff: [],
    };
    const all = allFields(d);
    const s = withFormatDefaults(d, {});
    expect(isVisible(all[2], s, all)).toBe(false); // wood is Yes, but export is No
    expect(isVisible(all[2], s)).toBe(true); // without the format's lines only the direct parent is checked
    expect(missingFields(d, s)).toEqual([]); // so the crate is not required
    expect(missingFields(d, { ...s, export: true })).toEqual(['Crate']);
    expect(cleanSpec(d, { ...s, crate: 5 }).crate).toBeUndefined();
    expect(docLines(d, { ...s, tech: 'RHS system' })).toEqual(['Always', 'Calibration for 1 hour(s).', 'RHS only']);
    expect(docLines(d, { ...s, tech: 'Conventional system', pq: 'Client/Distributor scope' })).toEqual(['Always', 'Conventional only']); // the calibration line goes with its line
    expect(progress(d, s)).toEqual({ done: 0, total: 0, percent: 100 });
    expect(progress(d, { ...s, export: true })).toEqual({ done: 0, total: 1, percent: 0 });
    expect(progress(d, { ...s, export: true, crate: 3 })).toEqual({ done: 1, total: 1, percent: 100 });
  });
});

describe('work order level options and packaging', () => {
  const opt = (fields: WoFormatDefinition['sections'][0]['fields']): WoFormatDefinition => ({
    sections: [{ title: 'Production', fields: [{ key: 'capacity', label: 'Capacity', type: 'text', required: true }] }, { title: 'Options and packaging', scope: 'work_order', fields }],
    documentation: [], instructions: [], signoff: [],
  });
  const hooter = { key: 'acc_hooter', label: 'Hooter', type: 'yesno' as const, default: false };
  const chambers = { key: 'chambers', label: 'Hooter connectivity', type: 'select' as const, options: ['4', '8'], required: true, show_if: { key: 'acc_hooter', equals: true } };
  const lux = { key: 'lux', label: 'LUX meter', type: 'yesno' as const };
  const a = opt([hooter, chambers]);
  const b = opt([hooter, lux]);

  it('the work order section is not part of a job (not saved, not required, not counted)', () => {
    expect(hasWoSection(a)).toBe(true);
    expect(cleanSpec(a, { capacity: '200', acc_hooter: true })).toEqual({ capacity: '200' });
    expect(missingFields(a, { acc_hooter: true })).toEqual(['Capacity']);
    expect(progress(a, { acc_hooter: true })).toEqual({ done: 0, total: 1, percent: 0 });
  });
  it('lines of several formats are asked once, and a hidden line is not required', () => {
    const u = unionWoFields([a, b]);
    expect(u.map((f) => f.key)).toEqual(['acc_hooter', 'chambers', 'lux']);
    expect(missingWoFields(u, { acc_hooter: false })).toEqual([]);
    expect(missingWoFields(u, { acc_hooter: true })).toEqual(['Hooter connectivity']);
  });
  it('printing adds only the lines of that job format', () => {
    expect(withWoOptions(b, { capacity: '200' }, { acc_hooter: true, lux: true, chambers: '4' })).toEqual({ capacity: '200', acc_hooter: true, lux: true });
    expect(withWoOptions(b, { capacity: '200' }, null)).toEqual({ capacity: '200' });
  });
  it('an older copy without the scope mark is recognised by the section name', () => {
    const old = opt([hooter]);
    old.sections[1] = { title: 'Options and packaging', fields: [hooter] };
    expect(hasWoSection(old)).toBe(true);
    expect(cleanSpec(old, { capacity: '200', acc_hooter: true })).toEqual({ capacity: '200' });
  });
});

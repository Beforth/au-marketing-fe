/**
 * A work order format shown as the real work order page: the same header, 3/4/5-column grid, banners and bullet boxes as the
 * Word work order and the printout (both are drawn from the same `layout`). Click a bold value to change what a new job
 * starts with; click the red * beside it to make the line required; edit the documentation and instruction lines in place.
 */
import React from 'react';
import { PlusIcon as Plus, XIcon as X } from '../befui/icons';
import { Input, Select } from '../befui/adapters';
import { Segmented } from '../befui/segmented';
import { Button } from '../befui/button';
import { allFields, effectiveLayout } from '../../lib/job-spec';
import type { WoFormatDefinition, WoFormatField } from '../../lib/marketing-api';

const GHOST = '!h-6 border-transparent bg-amber-50/70 px-1 text-[13px] font-bold shadow-none hover:border-bf-border focus:border-bf-ring focus:bg-white';
const YES_NO = [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }];
const SLOT = /\{([a-z0-9_]+)\}/g;

/** Editable bullet list (documentation / special instruction). */
const BulletList: React.FC<{ items: string[]; onChange: (v: string[]) => void; hint?: string }> = ({ items, onChange, hint }) => (
  <div className="px-2 py-1.5">
    {hint && <p className="mb-1 text-xs text-slate-500">{hint}</p>}
    <ul className="space-y-0.5">
      {items.map((t, i) => (
        <li key={i} className="group/li flex items-center gap-2">
          <span className="text-slate-500">•</span>
          <div className="flex-1"><Input aria-label={`Line ${i + 1}`} className="!h-7 border-transparent bg-transparent px-1.5 text-[13px] shadow-none hover:border-bf-border focus:border-bf-ring focus:bg-white" value={t} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} /></div>
          <button type="button" aria-label="Remove line" title="Remove line" onClick={() => onChange(items.filter((_, j) => j !== i))} className="rounded p-1 text-slate-400 opacity-0 hover:bg-bf-muted hover:text-bf-destructive group-hover/li:opacity-100 focus:opacity-100"><X className="size-3.5" /></button>
        </li>
      ))}
    </ul>
    <Button variant="ghost" size="xs" className="mt-1" onClick={() => onChange([...items, ''])}><Plus /> Add a line</Button>
  </div>
);

export const WorkOrderDocument: React.FC<{ def: WoFormatDefinition; onChange: (d: WoFormatDefinition) => void }> = ({ def, onChange }) => {
  const lay = effectiveLayout(def);
  const fields = new Map(allFields(def).map((f) => [f.key, f]));
  const widths = lay.widths?.length === lay.cols ? lay.widths : Array(lay.cols).fill(100 / lay.cols);
  const labelOf = (k: string) => fields.get(k)?.label || k;
  const codes = allFields(def).filter((f) => f.type !== 'yesno').map((f) => `{${f.key}}`).join('  ');

  const patch = (key: string, p: Partial<WoFormatField>) =>
    onChange({ ...def, sections: def.sections.map((s) => ({ ...s, fields: s.fields.map((f) => (f.key === key ? { ...f, ...p } : f)) })) });
  const setDefault = (f: WoFormatField, v: string | number | boolean | undefined) => {
    onChange({ ...def, sections: def.sections.map((s) => ({ ...s, fields: s.fields.map((x) => {
      if (x.key !== f.key) return x;
      const n = { ...x }; if (v === undefined || v === '') delete n.default; else n.default = v; return n;
    }) })) });
  };

  /** One value box in a cell. */
  const Slot: React.FC<{ f: WoFormatField }> = ({ f }) => (
    <span className="inline-flex items-center gap-0.5 align-middle">
      {f.type === 'yesno' ? (
        <Segmented value={f.default ? 'yes' : 'no'} onValueChange={(v) => setDefault(f, v === 'yes')} options={YES_NO} />
      ) : f.type === 'select' ? (
        <Select aria-label={f.label} containerClassName="inline-block !w-auto min-w-[8rem]" value={String(f.default ?? '')} onChange={(v) => setDefault(f, v ? String(v) : undefined)}
          options={(f.options ?? []).map((o) => ({ value: o, label: o }))} placeholder="picked on each job" triggerClassName="!h-6 border-transparent bg-amber-50/70 font-bold shadow-none hover:border-bf-border" />
      ) : (
        <Input aria-label={f.label} containerClassName="inline-block !w-auto" className={GHOST} style={{ width: `${Math.max(9, String(f.default ?? '').length + 3)}ch` }}
          type={f.type === 'number' ? 'number' : 'text'} placeholder="each job" value={String(f.default ?? '')}
          onChange={(e) => setDefault(f, e.target.value === '' ? undefined : f.type === 'number' ? Number(e.target.value) : e.target.value)} />
      )}
      {f.type !== 'yesno' && (
        <button type="button" onClick={() => patch(f.key, { required: !f.required })} aria-pressed={!!f.required}
          title={f.required ? 'Must be filled on each job. Click to make it optional' : 'Click to make this line required'}
          className={`px-0.5 text-sm font-bold ${f.required ? 'text-red-600' : 'text-slate-300 hover:text-red-400'}`}>*</button>
      )}
    </span>
  );

  /** A grid text such as "Capacity: {capacity}" with the slots as editors. */
  const Rich: React.FC<{ text: string }> = ({ text }) => {
    const out: React.ReactNode[] = []; let last = 0; let i = 0;
    for (const m of text.matchAll(SLOT)) {
      if (m.index! > last) out.push(<span key={i++}>{text.slice(last, m.index)}</span>);
      const f = fields.get(m[1]);
      out.push(f ? <React.Fragment key={i++}><Slot f={f} />{f.show_if && <span className="ml-1 text-[11px] font-normal text-slate-500">(only when {labelOf(f.show_if.key)} is {f.show_if.equals === true ? 'Yes' : f.show_if.equals === false ? 'No' : `"${f.show_if.equals ?? ''}"`})</span>}</React.Fragment> : null);
      last = m.index! + m[0].length;
    }
    if (last < text.length) out.push(<span key={i++}>{text.slice(last)}</span>);
    return <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5">{out}</div>;
  };

  const td = 'border border-black px-1.5 py-1 align-middle';
  return (
    <div className="mx-auto w-full max-w-[900px] overflow-x-auto rounded-bf-md border border-bf-border bg-white p-6 text-[13px] leading-snug text-black shadow-bf-sm" style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}>
      <table className="mb-4 w-full table-fixed border-collapse text-center">
        <colgroup><col style={{ width: '17.7%' }} /><col style={{ width: '71.9%' }} /><col style={{ width: '10.4%' }} /></colgroup>
        <tbody>
          <tr>
            <td className="border border-dashed border-black p-2"><img src="/work-order-logo.png" alt="" className="mx-auto max-h-24" /></td>
            <td className="border border-dashed border-black p-2"><div className="mb-3 font-bold">Aureole Pharma Pvt. Ltd.</div><div className="text-[12px] font-bold">Address -Plot No. B – 61, Malegaon MIDC, Tal - Sinnar, Dist. - Nashik 422 113 Maharashtra, India</div></td>
            <td className="border border-dashed border-black p-2 font-bold">Page 1 of 1</td>
          </tr>
          <tr>
            <td className="border border-dashed border-black p-2" />
            <td className="border border-dashed border-black p-2 text-left"><b>Title: - Machine Work Order (Domestic) –</b><br />Job No:</td>
            <td className="border border-dashed border-black p-2">Rev.: 00</td>
          </tr>
        </tbody>
      </table>
      <div className="mb-3 text-[13px] font-bold">
        <div className="text-right">Date: <span className="font-normal italic text-slate-400">filled on each job</span></div>
        <div className="ml-[28%] mt-1 space-y-1">
          <div>Work Order No:</div><div>Job No:</div><div>Equipment No.:</div><div className="text-base">Delivery Date:</div>
        </div>
      </div>

      <table className="w-full table-fixed border-collapse">
        <colgroup>{widths.map((w, i) => <col key={i} style={{ width: `${w}%` }} />)}</colgroup>
        <tbody>
          {lay.rows.map((r, ri) => {
            if (r.k === 'head') return <tr key={ri}><td colSpan={lay.cols} className={`${td} bg-slate-50 text-center font-bold`}>{r.text}</td></tr>;
            if (r.k === 'banner') return <tr key={ri}><td colSpan={lay.cols} className={`${td} text-center text-base font-bold`}><div className="flex justify-center"><Rich text={r.text} /></div></td></tr>;
            if (r.k === 'cells') return (
              <tr key={ri}>{r.cells.map((c, ci) => <td key={ci} colSpan={c.span} className={td}>{c.text ? <Rich text={c.text} /> : null}</td>)}</tr>
            );
            const items = r.source === 'documentation' ? def.documentation : def.instructions;
            return (
              <React.Fragment key={ri}>
                <tr><td colSpan={lay.cols} className={`${td} bg-slate-50 text-center font-bold`}>{r.title}</td></tr>
                <tr><td colSpan={lay.cols} className="border border-black p-0">
                  <BulletList items={items} onChange={(v) => onChange(r.source === 'documentation' ? { ...def, documentation: v } : { ...def, instructions: v })}
                    hint={r.source === 'documentation' && codes ? `A {code} is replaced by the job's value. Available: ${codes}` : undefined} />
                </td></tr>
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-slate-500">Yellow boxes are what a new job starts with (empty = filled on each job). A red * means the job is not complete until it is filled.</p>
    </div>
  );
};

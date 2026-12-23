/**
 * Settings -> Work order formats (admin only). One format per kind of equipment: which lines show, the pre-filled values,
 * standard sizes, documentation text and sign-off. Saving a change adds a new version; jobs already filled keep the version they used.
 */
import React, { useEffect, useState } from 'react';
import {
  MoreIcon,
  ArrowDownIcon as ArrowDown,
  ArrowUpIcon as ArrowUp,
  ChevronDownIcon as ChevronDown,
  ChevronRightIcon as ChevronRight,
  EyeIcon as Eye,
  EditIcon as Pencil,
  PlusIcon as Plus,
  TrashIcon as Trash2,
  XIcon as X,
} from '../befui/icons';
import { useApp } from '../../App';
import { Input, Select } from '../befui/adapters';
import { Textarea } from '../befui/input';
import { Field } from '../befui/label';
import { Segmented } from '../befui/segmented';
import { Switch } from '../../UI/Switch';
import { Button } from '../befui/button';
import { Badge } from '../befui/badge';
import { ConfirmModal } from '../ui/ConfirmModal';
import { Card } from '../ui/Card';
import { WorkOrderDocument } from './WorkOrderDocument';
import { DataTable, type Column } from '../ui/DataTable';
import { Pagination } from '../ui/Pagination';
import { SearchInput } from '../ui/SearchInput';
import { marketingAPI, type WoFieldType, type WoFormatDefinition, type WoFormatField, type WoFormatSection, type WorkOrderFormat } from '../../lib/marketing-api';
import { allFields } from '../../lib/job-spec';
import { printJobWorkOrder } from '../../lib/job-spec-print';

const TYPES: { value: WoFieldType; label: string }[] = [
  { value: 'text', label: 'Text' }, { value: 'number', label: 'Number' }, { value: 'select', label: 'Dropdown' }, { value: 'yesno', label: 'Yes / No' },
];
const COMPANIES = [{ value: 'ap', label: 'AP' }, { value: 'apeq', label: 'APEQ' }];
const YES_NO = [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }];

interface Draft { id?: number; company: 'ap' | 'apeq'; name: string; equipment: string; def: WoFormatDefinition }

const EMPTY_DEF: WoFormatDefinition = {
  sections: [{ title: 'Specifications', fields: [] }],
  documentation: [], instructions: [],
  signoff: [{ role: 'Prepared by', name: '', title: '' }, { role: 'Reviewed by', name: '', title: '' }, { role: 'Approved by', name: '', title: '' }],
};

const PAGE_SIZES = [25, 50];
const COMPANY_NAME: Record<string, string> = { ap: 'Aureole Pharmatech', apeq: 'Aureole Process Equipment' };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').replace(/^(\d)/, 'f_$1').slice(0, 30) || 'field';
const isAutoKey = (k: string) => /^field_\d+$/.test(k);
const move = <T,>(arr: T[], i: number, d: number): T[] => { const j = i + d; if (j < 0 || j >= arr.length) return arr; const c = [...arr]; [c[i], c[j]] = [c[j], c[i]]; return c; };
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

/** Choices of a dropdown as small tags: type one and press Enter (or Add), click x to remove. */
const Tags: React.FC<{ value: string[]; onChange: (v: string[]) => void }> = ({ value, onChange }) => {
  const [text, setText] = useState('');
  const add = () => { const t = text.trim(); if (t && !value.includes(t)) onChange([...value, t]); setText(''); };
  return (
    <Field label="Choices" hint="Type a choice and press Enter">
      <div className="flex flex-wrap items-center gap-2">
        {value.map((o) => (
          <span key={o} className="inline-flex items-center gap-1 rounded-full bg-bf-secondary px-2.5 py-1 text-sm text-slate-800">
            {o}<button type="button" onClick={() => onChange(value.filter((x) => x !== o))} aria-label={`Remove ${o}`} className="text-slate-500 hover:text-slate-900"><X /></button>
          </span>
        ))}
        <div className="flex min-w-[12rem] flex-1 gap-2">
          <Input value={text} placeholder="New choice" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
          <Button variant="outline" onClick={add}>Add</Button>
        </div>
      </div>
    </Field>
  );
};

const KINDS: { value: WoFieldType; label: string }[] = [
  { value: 'text', label: 'Short text' }, { value: 'number', label: 'Number' }, { value: 'select', label: 'Pick from a list' }, { value: 'yesno', label: 'Yes or No' },
];

const KIND_LABEL: Record<WoFieldType, string> = { text: 'Text', number: 'Number', select: 'List', yesno: 'Yes / No' };

/** One line of a format as a short row (name, kind, required). Edit opens a small form for what the line is; its starting value is changed on the work order page. */
const FieldRow: React.FC<{
  f: WoFormatField; others: WoFormatField[]; first: boolean; last: boolean; open: boolean; onToggle: () => void;
  onChange: (f: WoFormatField) => void; onMove: (d: number) => void; onRemove: () => void;
}> = ({ f, others, first, last, open, onToggle, onChange, onMove, onRemove }) => {
  const set = (patch: Partial<WoFormatField>) => onChange({ ...f, ...patch });
  const setType = (t: WoFieldType) => { const n: WoFormatField = { ...f, type: t }; delete n.default; delete n.fills; if (t !== 'select') delete n.options; else n.options = n.options ?? []; if (t === 'yesno') { delete n.required; delete n.unit; n.default = false; } onChange(n); };
  const setOptions = (opts: string[]) => {
    const n: WoFormatField = { ...f, options: opts };
    if (n.default !== undefined && !opts.includes(String(n.default))) delete n.default;
    if (n.fills) { const fills: Record<string, Record<string, string>> = {}; for (const o of opts) fills[o] = n.fills[o] ?? {}; n.fills = fills; }
    onChange(n);
  };
  const fillKeys = f.fills ? Array.from(new Set(Object.values(f.fills).flatMap((m) => Object.keys(m)))) : [];
  const labelOf = (k: string) => others.find((o) => o.key === k)?.label || k;
  const when = f.show_if ? `only when ${labelOf(f.show_if.key)} is ${f.show_if.equals === true ? 'Yes' : f.show_if.equals === false ? 'No' : `"${f.show_if.equals ?? ''}"`}` : '';
  return (
    <div>
      <div className="flex items-center gap-3 py-2">
        <div className="min-w-0 flex-1">
          <span className="text-sm font-medium text-slate-900">{f.label || 'New line'}</span>
          {when && <span className="ml-2 text-xs text-slate-500">{when}</span>}
        </div>
        <Badge variant="outline">{KIND_LABEL[f.type]}</Badge>
        {f.required && <Badge variant="danger">Required</Badge>}
        <Button variant={open ? 'soft' : 'outline'} size="sm" onClick={onToggle}>{open ? 'Done' : <><Pencil /> Edit</>}</Button>
      </div>
      {open && (
        <div className="mb-3 space-y-4 rounded-bf-lg border border-bf-border bg-bf-background p-4 shadow-bf-sm">
          <Input label="Name of the line" value={f.label} placeholder="e.g. Capacity" onChange={(e) => set({ label: e.target.value })} />
          <Field label="What does the user fill in?">
            <Segmented value={f.type} onValueChange={(v) => setType(v)} options={KINDS} />
          </Field>
          {f.type === 'select' && <Tags value={f.options ?? []} onChange={setOptions} />}
          {f.type === 'select' && f.fills && fillKeys.length > 0 && (
            <div className="rounded-bf-md bg-bf-muted/40 p-3">
              <p className="mb-2 text-sm font-medium text-slate-800">When a choice is picked, also fill these lines</p>
              <div className="space-y-2">
                {(f.options ?? []).map((o) => (
                  <div key={o} className="grid items-center gap-2 md:grid-cols-[5rem_repeat(auto-fit,minmax(10rem,1fr))]">
                    <span className="text-sm font-medium text-slate-700">{o}</span>
                    {fillKeys.map((k) => (
                      <Input key={k} aria-label={labelOf(k)} placeholder={labelOf(k)} value={f.fills?.[o]?.[k] ?? ''} onChange={(e) => set({ fills: { ...f.fills, [o]: { ...(f.fills?.[o] ?? {}), [k]: e.target.value } } })} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-3">
            {f.type !== 'yesno' && (
              <Field label="Required?" hint="The job is not complete until it is filled">
                <Segmented value={f.required ? 'yes' : 'no'} onValueChange={(v) => set({ required: v === 'yes' })} options={YES_NO} />
              </Field>
            )}
            {(f.type === 'text' || f.type === 'number') && (
              <Input label="Unit" hint="Shown after the value, e.g. Ltr" value={f.unit ?? ''} onChange={(e) => set({ unit: e.target.value || undefined })} />
            )}
            <Select label="Show only when" hint="Empty = always shown" value={f.show_if?.key ?? ''}
              onChange={(v) => { const n = { ...f }; if (v) { const src = others.find((o) => o.key === v); n.show_if = { key: String(v), equals: src?.type === 'yesno' ? true : null }; } else delete n.show_if; onChange(n); }}
              options={others.filter((o) => o.key !== f.key).map((o) => ({ value: o.key, label: o.label || o.key }))} placeholder="Always shown" />
            {f.show_if && (() => {
              const src = others.find((o) => o.key === f.show_if!.key);
              if (src?.type === 'yesno') return <Field label="is"><Segmented value={f.show_if.equals ? 'yes' : 'no'} onValueChange={(v) => set({ show_if: { key: f.show_if!.key, equals: v === 'yes' } })} options={YES_NO} /></Field>;
              if (src?.type === 'select') return <Select label="is" value={String(f.show_if.equals ?? '')} onChange={(v) => set({ show_if: { key: f.show_if!.key, equals: v ? String(v) : null } })} options={(src.options ?? []).map((o) => ({ value: o, label: o }))} placeholder="Pick" clearable={false} />;
              return <Input label="is" value={String(f.show_if.equals ?? '')} onChange={(e) => set({ show_if: { key: f.show_if!.key, equals: e.target.value } })} />;
            })()}
          </div>
          <div className="flex flex-wrap gap-1 border-t border-bf-border pt-3">
            <Button variant="ghost" size="sm" disabled={first} onClick={() => onMove(-1)}><ArrowUp /> Move up</Button>
            <Button variant="ghost" size="sm" disabled={last} onClick={() => onMove(1)}><ArrowDown /> Move down</Button>
            <Button variant="ghost" size="sm" className="ml-auto text-bf-destructive" onClick={onRemove}><Trash2 /> Remove this line</Button>
          </div>
        </div>
      )}
    </div>
  );
};

/** A section of the format: a plain heading with its lines under it, no box. */
const SectionBox: React.FC<{
  sec: WoFormatSection; keys: WoFormatField[]; open: boolean; first: boolean; last: boolean; openField: number | null; setOpenField: (i: number | null) => void;
  onToggle: () => void; onChange: (s: WoFormatSection, renamed?: { from: string; to: string }) => void; onMove: (d: number) => void; onRemove: () => void;
}> = ({ sec, keys, open, first, last, openField, setOpenField, onToggle, onChange, onMove, onRemove }) => {
  const addField = () => {
    let n = 1; while (keys.some((k) => k.key === `field_${n}`)) n++;
    onChange({ ...sec, fields: [...sec.fields, { key: `field_${n}`, label: '', type: 'text' }] });
  };
  const changeField = (fi: number, nf: WoFormatField) => {
    const old = sec.fields[fi];
    let next = nf;
    let renamed: { from: string; to: string } | undefined;
    if (isAutoKey(old.key) && nf.label !== old.label) { // a new line's code follows its name until it is saved once
      let k = slug(nf.label); let n = 2; const base = k;
      while (keys.some((x) => x !== old && x.key === k)) k = `${base}_${n++}`;
      next = { ...nf, key: k };
      renamed = { from: old.key, to: k };
    }
    onChange({ ...sec, fields: sec.fields.map((x, j) => (j === fi ? next : x)) }, renamed);
  };
  return (
    <section>
      <header className="flex items-center gap-2 border-b border-bf-border pb-2">
        <Button variant="ghost" size="icon-sm" onClick={onToggle} aria-label={open ? 'Fold section' : 'Open section'}>{open ? <ChevronDown /> : <ChevronRight />}</Button>
        <div className="flex-1"><Input aria-label="Section title" placeholder="Section title" className="!h-8 border-transparent bg-transparent text-base font-semibold shadow-none" value={sec.title} onChange={(e) => onChange({ ...sec, title: e.target.value })} /></div>
        <span className="text-xs text-slate-500">{sec.fields.length} lines</span>
        <Button variant="ghost" size="icon-sm" disabled={first} onClick={() => onMove(-1)} aria-label="Move section up"><ArrowUp /></Button>
        <Button variant="ghost" size="icon-sm" disabled={last} onClick={() => onMove(1)} aria-label="Move section down"><ArrowDown /></Button>
        <Button variant="ghost" size="icon-sm" onClick={onRemove} aria-label="Remove section"><Trash2 /></Button>
      </header>
      {open && (
        <div className="divide-y divide-bf-border">
          {sec.fields.map((f, fi) => (
            <FieldRow key={fi} f={f} others={keys} first={fi === 0} last={fi === sec.fields.length - 1} open={openField === fi} onToggle={() => setOpenField(openField === fi ? null : fi)}
              onChange={(nf) => changeField(fi, nf)} onMove={(d) => { onChange({ ...sec, fields: move(sec.fields, fi, d) }); setOpenField(null); }}
              onRemove={() => { onChange({ ...sec, fields: sec.fields.filter((_, j) => j !== fi) }); setOpenField(null); }} />
          ))}
          <div className="py-2"><Button variant="soft" size="sm" onClick={addField}><Plus /> Add line</Button></div>
        </div>
      )}
    </section>
  );
};

/** Standard sizes: pick which lines a size fills, then one row per size. */
const SizesBox: React.FC<{ def: WoFormatDefinition; onChange: (d: WoFormatDefinition) => void }> = ({ def, onChange }) => {
  const sizes = def.sizes ?? { keys: [], rows: [] };
  const candidates = allFields(def).filter((f) => f.type === 'text' || f.type === 'number');
  const labelOf = (k: string) => candidates.find((c) => c.key === k)?.label ?? k;
  const setSizes = (s: { keys: string[]; rows: typeof sizes.rows }) => onChange({ ...def, sizes: s.keys.length || s.rows.length ? s : undefined });
  const toggleKey = (k: string) => {
    const keys = sizes.keys.includes(k) ? sizes.keys.filter((x) => x !== k) : [...sizes.keys, k];
    setSizes({ keys, rows: sizes.rows.map((r) => ({ ...r, values: Object.fromEntries(Object.entries(r.values).filter(([vk]) => keys.includes(vk))) })) });
  };
  const setRow = (i: number, patch: Partial<(typeof sizes.rows)[number]>) => setSizes({ ...sizes, rows: sizes.rows.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
  return (
    <div className="rounded-bf-md border border-bf-border p-4">
      <h4 className="text-sm font-semibold text-slate-800">Standard sizes (optional)</h4>
      <p className="mb-3 text-sm text-slate-500">On a job, picking a size fills these lines. "Odd size" stays available for anything else.</p>
      <Field label="Lines a size fills">
        <div className="flex flex-wrap gap-2">
          {candidates.map((c) => (
            <button key={c.key} type="button" onClick={() => toggleKey(c.key)}
              className={`rounded-full border px-3 py-1 text-sm ${sizes.keys.includes(c.key) ? 'border-bf-primary bg-bf-primary-soft text-bf-primary' : 'border-bf-border text-slate-600 hover:bg-bf-muted'}`}>{c.label}</button>
          ))}
        </div>
      </Field>
      {sizes.keys.length > 0 && (
        <>
          <div className="mt-3"><Input label="Model name pattern" hint="{size_code} is the code below, {variant} comes from the MOC, e.g. AP_SA_HC-{size_code}_V{variant}" value={def.model_template ?? ''} onChange={(e) => onChange({ ...def, model_template: e.target.value || undefined })} /></div>
          <div className="mt-3 overflow-x-auto">
            <div className="min-w-max space-y-2">
              <div className="flex gap-2 text-xs font-medium text-slate-500">
                <span className="w-44">Size name</span><span className="w-24">Code</span>{sizes.keys.map((k) => <span key={k} className="w-44">{labelOf(k)}</span>)}
              </div>
              {sizes.rows.map((r, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-44"><Input aria-label="Size name" placeholder="e.g. 600 Ltr" value={r.label} onChange={(e) => setRow(i, { label: e.target.value })} /></div>
                  <div className="w-24"><Input aria-label="Code" placeholder="6.0" value={r.code} onChange={(e) => setRow(i, { code: e.target.value })} /></div>
                  {sizes.keys.map((k) => (
                    <div key={k} className="w-44"><Input aria-label={labelOf(k)} value={String(r.values[k] ?? '')} onChange={(e) => setRow(i, { values: { ...r.values, [k]: e.target.value } })} /></div>
                  ))}
                  <Button variant="ghost" size="icon-sm" onClick={() => setSizes({ ...sizes, rows: sizes.rows.filter((_, j) => j !== i) })} aria-label="Remove size"><Trash2 /></Button>
                </div>
              ))}
            </div>
          </div>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => setSizes({ ...sizes, rows: [...sizes.rows, { label: '', code: '', values: {} }] })}><Plus /> Add size</Button>
        </>
      )}
    </div>
  );
};

const Editor: React.FC<{ draft: Draft; equipment: string[]; saving: boolean; onChange: (d: Draft) => void; onSave: () => void; onCancel: () => void }> = ({ draft, equipment, saving, onChange, onSave, onCancel }) => {
  const def = draft.def;
  const [openSec, setOpenSec] = useState<Set<number>>(() => new Set(def.sections.map((_, i) => i)));
  const [openLine, setOpenLine] = useState<{ si: number; fi: number } | null>(null); // only one line is open at a time
  const setDef = (d: WoFormatDefinition) => onChange({ ...draft, def: d });
  const keys = allFields(def);
  const equipOptions = Array.from(new Set([...equipment, draft.equipment].filter(Boolean))).map((e) => ({ value: e, label: e }));
  const placeholders = keys.filter((f) => f.type !== 'yesno').map((f) => `{${f.key}}`).join('  ');
  const toggle = (i: number) => setOpenSec((o) => { const n = new Set(o); if (n.has(i)) n.delete(i); else n.add(i); return n; });

  const changeSection = (si: number, s: WoFormatSection, renamed?: { from: string; to: string }) => {
    let sections = def.sections.map((x, j) => (j === si ? s : x));
    if (renamed) { // keep "only show when" and size lines pointing at the renamed code
      sections = sections.map((sec) => ({ ...sec, fields: sec.fields.map((x) => (x.show_if?.key === renamed.from ? { ...x, show_if: { ...x.show_if, key: renamed.to } } : x)) }));
    }
    setDef({ ...def, sections, ...(renamed && def.sizes ? { sizes: { ...def.sizes, keys: def.sizes.keys.map((k) => (k === renamed.from ? renamed.to : k)) } } : {}) });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Input label="Format name" required value={draft.name} onChange={(e) => onChange({ ...draft, name: e.target.value })} placeholder="e.g. Hot Air Oven (PLC)" />
        <Select label="Equipment" required value={draft.equipment} onChange={(v) => onChange({ ...draft, equipment: String(v ?? '') })} options={equipOptions} placeholder="Pick the equipment" searchable clearable={false} hint="Jobs for this equipment use this format" />
        <Select label="Company" value={draft.company} onChange={(v) => v && onChange({ ...draft, company: v as 'ap' | 'apeq' })} options={COMPANIES} clearable={false} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-slate-500">Click a value on the page to change it. Add or remove lines below the page.</p>
        <Button variant="outline" size="sm" className="ml-auto" onClick={() => { try { printJobWorkOrder({ companyName: COMPANY_NAME[draft.company], customer: '', woNumber: '', jobNumber: draft.name, equipment: draft.equipment, date: '', equipmentNo: '', deliveryDate: '' }, def, {}); } catch (e: any) { /* pop-up blocked */ } }}><Eye /> Print a blank copy</Button>
      </div>

      <WorkOrderDocument def={def} onChange={setDef} />

      <div className="space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Add or remove lines</h3>
          <p className="text-sm text-slate-500">A new line prints at the bottom of the work order, under "Other details".</p>
        </div>
        {def.sections.map((sec, si) => (
          <SectionBox key={si} sec={sec} keys={keys} open={openSec.has(si)} first={si === 0} last={si === def.sections.length - 1}
            openField={openLine?.si === si ? openLine.fi : null} setOpenField={(fi) => setOpenLine(fi == null ? null : { si, fi })}
            onToggle={() => toggle(si)} onChange={(s, r) => changeSection(si, s, r)}
            onMove={(d) => { setDef({ ...def, sections: move(def.sections, si, d) }); setOpenSec(new Set()); setOpenLine(null); }}
            onRemove={() => { setDef({ ...def, sections: def.sections.filter((_, j) => j !== si) }); setOpenSec(new Set()); setOpenLine(null); }} />
        ))}
        <Button variant="outline" onClick={() => { setDef({ ...def, sections: [...def.sections, { title: '', fields: [] }] }); setOpenSec((o) => new Set(o).add(def.sections.length)); }}><Plus /> Add section</Button>
      </div>

      <SizesBox def={def} onChange={setDef} />

      <div className="sticky bottom-0 z-10 flex items-center gap-2 rounded-bf-lg border border-bf-border bg-bf-background/95 px-4 py-3 shadow-bf-sm backdrop-blur">
        <p className="text-sm text-slate-500">{draft.id ? 'Saving adds a new version. Jobs already filled keep the version they used.' : 'The format is available on jobs as soon as you save.'}</p>
        <div className="ml-auto flex gap-2">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button loading={saving} onClick={onSave}>Save format</Button>
        </div>
      </div>
    </div>
  );
};

export const WorkOrderFormatsSettings: React.FC = () => {
  const { showToast } = useApp();
  const [formats, setFormats] = useState<WorkOrderFormat[] | null>(null);
  const [equipment, setEquipment] = useState<string[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<WorkOrderFormat | null>(null);
  const [loadingStart, setLoadingStart] = useState(false);
  const [starting, setStarting] = useState(false); // "New format" asks where to start from
  const [startFrom, setStartFrom] = useState('');
  const [search, setSearch] = useState('');
  const [equipFilter, setEquipFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const load = () => marketingAPI.listWorkOrderFormats().then(setFormats).catch((e) => { setFormats([]); showToast(e?.message || 'Could not load the formats', 'error'); });
  useEffect(() => { void load(); marketingAPI.listWorkOrderEquipment('ap').then(setEquipment).catch(() => setEquipment([])); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const open = (f?: WorkOrderFormat, asCopy = false) => setDraft(f
    ? { id: asCopy ? undefined : f.id, company: f.company, name: asCopy ? `${f.name} (copy)` : f.name, equipment: f.equipment, def: clone(f.definition) }
    : { company: 'ap', name: '', equipment: '', def: clone(EMPTY_DEF) });

  const save = async () => {
    if (!draft) return;
    if (!draft.name.trim() || !draft.equipment.trim()) { showToast('Enter the format name and pick the equipment', 'error'); return; }
    const sizes = draft.def.sizes && draft.def.sizes.keys.length ? { keys: draft.def.sizes.keys, rows: draft.def.sizes.rows.filter((r) => r.label.trim()) } : undefined;
    const def: WoFormatDefinition = { // blank lines and empty sections are tidied away
      ...draft.def,
      sections: draft.def.sections.filter((s) => s.title.trim() || s.fields.length).map((s) => ({ ...s, fields: s.fields.filter((f) => f.label.trim()) })),
      documentation: draft.def.documentation.map((l) => l.trim()).filter(Boolean),
      instructions: draft.def.instructions.map((l) => l.trim()).filter(Boolean),
      signoff: [], // sign-off names will come from approvals
      sizes: sizes && sizes.rows.length ? sizes : undefined,
    };
    setSaving(true);
    try {
      const body = { company: draft.company, name: draft.name, equipment: draft.equipment, definition: def };
      if (draft.id) await marketingAPI.updateWorkOrderFormat(draft.id, body); else await marketingAPI.createWorkOrderFormat(body);
      showToast('Format saved', 'success');
      setDraft(null);
      await load();
    } catch (e: any) { showToast(e?.message || 'Could not save the format. Your changes are still here.', 'error'); } finally { setSaving(false); }
  };

  const loadStarting = async () => {
    setLoadingStart(true);
    try {
      const r = await marketingAPI.loadStartingWorkOrderFormats();
      setFormats(r.formats);
      showToast(r.added || r.updated ? `Starting formats: ${r.added} added, ${r.updated} updated` : 'Starting formats are already up to date', 'success');
    } catch (e: any) { showToast(e?.message || 'Could not load the starting formats', 'error'); } finally { setLoadingStart(false); }
  };

  if (draft) return <Editor draft={draft} equipment={equipment} saving={saving} onChange={setDraft} onSave={save} onCancel={() => setDraft(null)} />;
  if (!formats) return <div className="py-12 text-center text-slate-500">Loading...</div>;

  const q = search.trim().toLowerCase();
  const shown = formats.filter((f) => (!equipFilter || f.equipment === equipFilter) && (!q || `${f.name} ${f.equipment} ${f.company}`.toLowerCase().includes(q)));
  const totalPages = Math.max(1, Math.ceil(shown.length / pageSize));
  const shownPage = Math.min(page, totalPages);
  const rows = shown.slice((shownPage - 1) * pageSize, shownPage * pageSize);
  const equipOptions = Array.from(new Set(formats.map((f) => f.equipment))).sort().map((e) => ({ value: e, label: e }));
  const stop = (fn: () => void) => (e: React.MouseEvent) => { e.stopPropagation(); fn(); };

  const columns: Column<WorkOrderFormat>[] = [
    { key: 'name', label: 'Format', render: (f) => <span className="font-medium text-slate-900">{f.name}</span> },
    { key: 'equipment', label: 'Equipment', render: (f) => <span className="text-slate-600">{f.equipment}</span> },
    { key: 'company', label: 'Company', render: (f) => f.company === 'ap'
      ? <Badge variant="info">AP</Badge>
      : <Badge className="border-violet-200 bg-violet-50 text-violet-700">APEQ</Badge> },
    { key: 'lines', label: 'Lines', align: 'right', render: (f) => <span className="tabular-nums text-slate-700">{allFields(f.definition).length}</span> },
    { key: 'sizes', label: 'Standard sizes', render: (f) => f.definition.sizes?.rows.length
      ? <Badge variant="success">{f.definition.sizes.rows.length} sizes</Badge>
      : <span className="text-slate-400">None</span> },
    { key: 'version', label: 'Version', render: (f) => <Badge variant={f.version > 1 ? 'warning' : 'outline'}>v{f.version}</Badge> },
    { key: 'actions', label: '', align: 'right', width: 150, render: (f) => (
      <div className="flex items-center justify-end gap-1">
        <Button variant="outline" size="sm" onClick={stop(() => open(f))}><Pencil /> Edit</Button>
        <Button variant="ghost" size="icon-sm" className="text-bf-destructive" onClick={stop(() => setRemoving(f))} aria-label={`Remove ${f.name}`} title="Remove"><Trash2 /></Button>
      </div>
    ) },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-[14rem] max-w-sm flex-1"><SearchInput inputSize="sm" placeholder="Search formats..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} onClear={() => { setSearch(''); setPage(1); }} /></div>
        <div className="w-64"><Select aria-label="Equipment" value={equipFilter} onChange={(v) => { setEquipFilter(String(v ?? '')); setPage(1); }} options={equipOptions} placeholder="All equipment" searchable /></div>
        <div className="ml-auto flex gap-2">
          {formats.length > 0 && <Button variant="outline" loading={loadingStart} onClick={loadStarting}>Update starting formats</Button>}
          <Button onClick={() => { setStarting(true); setStartFrom(''); }}><Plus /> New format</Button>
        </div>
      </div>
      <p className="text-sm text-slate-500">Each equipment has its own standard work order. Jobs open with the usual values and standard sizes filled in.</p>

      {starting && (
        <div className="flex flex-wrap items-end gap-3 rounded-bf-md border border-bf-border bg-bf-muted/40 p-3">
          <div className="min-w-[16rem] flex-1">
            <Select label="Start from" value={startFrom} onChange={(v) => setStartFrom(String(v ?? ''))} placeholder="A blank format" searchable
              options={formats.map((f) => ({ value: String(f.id), label: `A copy of ${f.name}` }))} hint="Copying a similar format saves typing every line" />
          </div>
          <Button onClick={() => { const src = formats.find((f) => String(f.id) === startFrom); setStarting(false); if (src) open(src, true); else open(); }}>Continue</Button>
          <Button variant="ghost" onClick={() => setStarting(false)}>Cancel</Button>
        </div>
      )}

      {formats.length === 0 ? (
        <div className="rounded-bf-md border border-dashed border-bf-border px-6 py-10 text-center">
          <p className="text-sm text-slate-700">No formats yet.</p>
          <p className="mb-4 text-sm text-slate-500">Load the starting formats (the AP work orders with the brochure's standard sizes), then change them here when needed.</p>
          <Button variant="outline" loading={loadingStart} onClick={loadStarting}>Load starting formats</Button>
        </div>
      ) : (
        <Card noPadding>
          <DataTable<WorkOrderFormat> columns={columns} data={rows} rowKey={(f) => f.id} onRowClick={(f) => open(f)} dense />
          {shown.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-500">No formats match. Try fewer words or clear the equipment filter.</p>}
          {shown.length > 0 && (
            <div className="border-t border-slate-100 px-4 py-3">
              <Pagination page={shownPage} pageSize={pageSize} total={shown.length} totalPages={totalPages} pageSizeOptions={PAGE_SIZES}
                onPageChange={setPage} onPageSizeChange={(n) => { setPageSize(n); setPage(1); }} />
            </div>
          )}
        </Card>
      )}

      <ConfirmModal
        isOpen={removing != null} onClose={() => setRemoving(null)} variant="danger" confirmLabel="Remove" title="Remove format"
        message={`Remove "${removing?.name ?? ''}" from the list? Jobs already filled with it still open and print as before.`}
        onConfirm={async () => {
          if (!removing) return;
          try { await marketingAPI.removeWorkOrderFormat(removing.id); showToast('Format removed', 'success'); setRemoving(null); await load(); }
          catch (e: any) { showToast(e?.message || 'Could not remove the format', 'error'); }
        }}
      />
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Input } from '../components/befui/adapters';
import { Segmented } from '../components/befui/segmented';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, DownloadCloud, Paperclip, Download } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { DataTable, Column } from '../components/ui/DataTable';
import { SearchInput } from '../components/ui/SearchInput';
import { Pagination } from '../components/ui/Pagination';
import { Badge } from '../components/befui/badge';
import { Button } from '../components/ui/Button';
import { DetailDrawer } from '../components/ui/DetailDrawer';
import { Modal } from '../components/ui/Modal';
import { PdfPreviewModal } from '../components/ui/PdfPreviewModal';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { PageLayout } from '../components/layout/PageLayout';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { marketingAPI, PriceBookEntry, PriceBookFile, PriceBookKind, DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from '../lib/marketing-api';

const dateText = (d?: string | null) => (d ? new Date(d).toLocaleDateString('en-IN') : '—');
const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
/** A hotel saved on an event as one total has no price per night; it is shown, but edited on the event. */
const billText = (r: PriceBookEntry) => (r.total_bill ? `Total bill ${rupees(r.total_bill)}` : 'Total bill only');
const KINDS = [{ value: 'hotel' as PriceBookKind, label: 'Hotels' }, { value: 'gift' as PriceBookKind, label: 'Gifts' }];
const blank = { name: '', location: '', people: '1', price: '', note: '' };

/** Events > Price Book: reference prices for hotel rooms (per night, by people in the room) and gifts (per piece). */
export const EventPriceBookPage: React.FC = () => {
  const { showToast } = useApp();
  const canView = useAppSelector(selectHasPermission('marketing.view_price_book'));
  const canCreate = useAppSelector(selectHasPermission('marketing.create_price_book'));
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_price_book'));
  const canDelete = useAppSelector(selectHasPermission('marketing.delete_price_book'));
  const [kind, setKind] = useState<PriceBookKind>('hotel');
  const [rows, setRows] = useState<PriceBookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<{ id?: number; v: typeof blank } | null>(null);
  const [saving, setSaving] = useState(false);
  const [viewRow, setViewRow] = useState<PriceBookEntry | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [filling, setFilling] = useState(false);
  const [removeRow, setRemoveRow] = useState<PriceBookEntry | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    marketingAPI.getPriceBook().then(setRows).catch((e) => showToast(e.message || 'Could not load the price book', 'error')).finally(() => setLoading(false));
  }, [showToast]);
  useEffect(() => { if (canView) load(); }, [canView, load]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => r.kind === kind && (!q || `${r.name} ${r.location || ''} ${r.note || ''}`.toLowerCase().includes(q)));
  }, [rows, kind, search]);

  useEffect(() => { setPage(1); }, [kind, search]);
  const totalPages = Math.max(1, Math.ceil(shown.length / pageSize));
  const pageRows = shown.slice((Math.min(page, totalPages) - 1) * pageSize, Math.min(page, totalPages) * pageSize);

  const openForm = (r?: PriceBookEntry) => setForm(r
    ? { id: r.id, v: { name: r.name, location: r.location || '', people: String(r.people || 1), price: String(r.price), note: r.note || '' } }
    : { v: blank });
  const set = (k: keyof typeof blank, val: string) => setForm((f) => f && { ...f, v: { ...f.v, [k]: val } });

  const save = async () => {
    if (!form) return;
    const { name, location, people, price, note } = form.v;
    if (!name.trim()) return showToast(kind === 'hotel' ? 'Enter the hotel name' : 'Enter the gift name', 'error');
    if (price === '' || Number(price) < 0) return showToast('Enter the price', 'error');
    if (kind === 'hotel' && !(Number(people) >= 1)) return showToast('Enter how many people stay in the room', 'error');
    setSaving(true);
    try {
      await marketingAPI.savePriceBookEntry({ kind, name: name.trim(), location: location.trim() || null, people: kind === 'hotel' ? Number(people) : null, price: Number(price), note: note.trim() || null }, form.id);
      showToast('Saved', 'success');
      setForm(null);
      load();
    } catch (e: any) {
      showToast(e.message || 'Could not save', 'error');
    } finally {
      setSaving(false);
    }
  };

  const [preview, setPreview] = useState<{ url: string; name: string } | null>(null);
  const openFile = (f: PriceBookFile) =>
    marketingAPI.getEventFileDownloadUrl(f.event_id, f.id).then((url) => setPreview({ url, name: f.file_name })).catch((e) => showToast(e.message || 'Could not open the file', 'error'));
  const saveFile = (f: PriceBookFile) =>
    marketingAPI.downloadEventFile(f.event_id, f.id, f.file_name).catch((e) => showToast(e.message || 'Could not download the file', 'error'));

  const fill = async () => {
    setFilling(true);
    try {
      const { added } = await marketingAPI.fillPriceBookFromEvents();
      showToast(added ? `Added ${added} price${added === 1 ? '' : 's'} from saved events` : 'Already up to date', 'success');
      load();
    } catch (e: any) {
      showToast(e.message || 'Could not read the events', 'error');
    } finally {
      setFilling(false);
    }
  };

  const remove = async () => {
    if (!removeRow) return;
    try {
      await marketingAPI.deletePriceBookEntry(removeRow.id);
      showToast('Deleted', 'success');
      load();
    } catch (e: any) {
      showToast(e.message || 'Could not delete', 'error');
    }
    setRemoveRow(null);
  };

  const crumbs = [{ label: 'Events', href: '/events' }, { label: 'Price Book' }];
  if (!canView) {
    return <PageLayout title="Price Book" breadcrumbs={crumbs}><Card><p className="text-center py-12 text-slate-600">You do not have permission to view the price book.</p></Card></PageLayout>;
  }

  const hotel = kind === 'hotel';
  const columns: Column<PriceBookEntry>[] = [
    { key: 'name', label: hotel ? 'Hotel' : 'Gift', render: (r) => <span className="font-semibold text-slate-900">{r.name}</span> },
    ...(hotel ? [
      { key: 'location', label: 'City / address', render: (r: PriceBookEntry) => <span className="text-slate-600">{r.location || '—'}</span> },
      { key: 'people', label: 'People in room', align: 'right' as const, render: (r: PriceBookEntry) => <span className="tabular-nums">{r.people ?? '—'}</span> },
    ] : []),
    { key: 'price', label: hotel ? 'Price per night' : 'Price per piece', align: 'right', render: (r) => (r.bill_only
      ? <span className="block"><span className="font-semibold tabular-nums">{billText(r)}</span><span className="block text-xs text-slate-500">Price per night not entered</span></span>
      : <span className="font-semibold tabular-nums">{rupees(r.price)}</span>) },
    { key: 'event_date', label: 'Event start date', render: (r) => <span className="tabular-nums text-slate-600">{dateText(r.event_date)}{!r.source_event_id && !r.source_hidden && <span className="text-slate-400"> (added)</span>}</span> },
    ...(hotel ? [{ key: 'files', label: 'Files', align: 'center' as const, render: (r: PriceBookEntry) => (r.files?.length
      ? <span className="inline-flex items-center gap-1 text-blue-600"><Paperclip size={14} />{r.files.length}</span> : <span className="text-slate-300">—</span>) }] : []),
    { key: 'note', label: 'Note', render: (r) => <span className="block max-w-[16rem] truncate text-slate-600" title={r.note || undefined}>{r.note || '—'}</span> },
    {
      key: 'source', label: 'Source',
      render: (r) => r.source_event_id
        ? <Link className="text-blue-600 hover:underline" to={`/events/${r.source_event_id}`} onClick={(e) => e.stopPropagation()}>{r.source_event_name || `Event #${r.source_event_id}`}</Link>
        : r.source_hidden ? <span className="text-slate-500">Another event</span> : <Badge variant="default">Added manually</Badge>,
    },
    ...(canEdit || canDelete ? [{
      key: 'actions', label: '', align: 'right' as const, width: 90,
      render: (r: PriceBookEntry) => !r.bill_only && (
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          {canEdit && <Button variant="ghost" size="xs" aria-label="Edit" className="w-8 h-8 p-0 border border-slate-200 bg-white text-blue-600 hover:bg-slate-50" onClick={() => openForm(r)}><Edit size={16} /></Button>}
          {canDelete && <Button variant="ghost" size="xs" aria-label="Delete" className="w-8 h-8 p-0 border border-slate-200 bg-white text-rose-500 hover:bg-slate-50" onClick={() => setRemoveRow(r)}><Trash2 size={16} /></Button>}
        </div>
      ),
    }] : []),
  ];
  return (
    <PageLayout
      title="Price Book"
      description="Hotel room and gift prices, added automatically when an event is saved. Hotel prices are per room per night, by how many people share the room. A hotel entered as one total shows its total bill. The date is the start date of the event the price came from; each event keeps its own row and invoices. Open a row to see its invoice files."
      breadcrumbs={crumbs}
      actions={canCreate && (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" leftIcon={<DownloadCloud size={14} />} onClick={fill} disabled={filling}>{filling ? 'Reading events...' : 'Fill from events'}</Button>
          <Button size="sm" leftIcon={<Plus size={14} strokeWidth={3} />} onClick={() => openForm()}>{hotel ? 'Add hotel price' : 'Add gift price'}</Button>
        </div>
      )}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
          <SearchInput placeholder={hotel ? 'Search hotel, city or note...' : 'Search gift or note...'} value={search} onChange={(e) => setSearch(e.target.value)} onClear={() => setSearch('')} containerClassName="max-w-sm shadow-none" />
          <Segmented<PriceBookKind> options={KINDS} value={kind} onValueChange={(k) => { setKind(k); setSearch(''); }} />
        </div>
        <Card noPadding className="overflow-hidden">
          {!loading && !shown.length ? (
            <p className="m-4 rounded-lg border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">{rows.some((r) => r.kind === kind) ? 'Nothing matches your search.' : `No ${hotel ? 'hotel' : 'gift'} prices yet.${canCreate ? ' Use the button above to add one, or "Fill from events".' : ''}`}</p>
          ) : (
            <>
              <DataTable<PriceBookEntry> data={pageRows} columns={columns} rowKey={(r) => r.id} onRowClick={setViewRow} isLoading={loading} dense />
              <div className="border-t border-slate-100 px-4 py-3">
                <Pagination page={Math.min(page, totalPages)} pageSize={pageSize} total={shown.length} totalPages={totalPages} onPageChange={setPage}
                  onPageSizeChange={(n) => { setPageSize(n); setPage(1); }} pageSizeOptions={PAGE_SIZE_OPTIONS} />
              </div>
            </>
          )}
        </Card>
      </div>

      <DetailDrawer
        open={!!viewRow}
        onClose={() => setViewRow(null)}
        title={viewRow?.name || ''}
        subtitle={viewRow?.kind === 'hotel' ? 'Hotel room price' : 'Gift price'}
        fields={viewRow ? [
          { label: viewRow.kind === 'hotel' ? 'Price per night' : 'Price per piece', section: 'Price', value: viewRow.bill_only ? 'Not entered' : rupees(viewRow.price) },
          { label: 'Total bill', section: 'Price', value: viewRow.bill_only ? (viewRow.total_bill ? rupees(viewRow.total_bill) : 'Hidden: needs permission to see event amounts') : undefined },
          { label: 'People in room', section: 'Price', value: viewRow.kind === 'hotel' && !viewRow.bill_only ? viewRow.people : undefined },
          { label: 'City / address', section: 'Price', value: viewRow.location },
          { label: 'Note', section: 'Price', value: viewRow.note },
          { label: 'Source', section: 'Added', value: viewRow.source_event_id ? viewRow.source_event_name || `Event #${viewRow.source_event_id}` : viewRow.source_hidden ? 'Another event' : 'Added manually', href: viewRow.source_event_id ? `/events/${viewRow.source_event_id}` : undefined },
          { label: viewRow.source_event_id || viewRow.source_hidden ? 'Event start date' : 'Date added', section: 'Added', value: dateText(viewRow.event_date) },
          { label: 'Added on', section: 'Added', value: viewRow.created_at ? new Date(viewRow.created_at).toLocaleDateString('en-IN') : '' },
          { label: 'Last changed', section: 'Added', value: viewRow.updated_at ? new Date(viewRow.updated_at).toLocaleDateString('en-IN') : '' },
        ] : []}
        footer={viewRow && !viewRow.bill_only && (canEdit || canDelete) && (
          <>
            {canEdit && <Button variant="outline" className="flex-1" leftIcon={<Edit size={15} />} onClick={() => { openForm(viewRow); setViewRow(null); }}>Edit</Button>}
            {canDelete && <Button variant="outline" className="flex-1 text-rose-600" leftIcon={<Trash2 size={15} />} onClick={() => { setRemoveRow(viewRow); setViewRow(null); }}>Delete</Button>}
          </>
        )}
      >
        {viewRow && viewRow.kind === 'hotel' && !viewRow.source_hidden && (
          <section>
            <h3 className="mb-3 flex items-center gap-3 text-sm font-semibold text-slate-900 after:h-px after:flex-1 after:bg-slate-200">Invoices and files</h3>
            {viewRow.files?.length ? (
              <ul className="rounded-xl border border-slate-200 divide-y divide-slate-100">
                {viewRow.files.map((f) => (
                  <li key={f.id} className="flex items-center gap-2 px-4 py-2.5 text-sm">
                    <Paperclip size={14} className="text-slate-400 shrink-0" />
                    <button type="button" className="min-w-0 flex-1 truncate text-left text-blue-600 hover:underline" onClick={() => openFile(f)}>{f.file_name}</button>
                    <button type="button" aria-label="Download" className="p-1 text-slate-500 hover:text-slate-800" onClick={() => saveFile(f)}><Download size={15} /></button>
                  </li>
                ))}
              </ul>
            ) : <p className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-sm text-slate-400">No invoice was uploaded for this stay.</p>}
          </section>
        )}
        {viewRow && (() => {
          const same = rows.filter((r) => r.kind === viewRow.kind && r.name.toLowerCase() === viewRow.name.toLowerCase() && (r.location || '').toLowerCase() === (viewRow.location || '').toLowerCase());
          return same.length > 1 && (
            <section>
              <h3 className="mb-3 flex items-center gap-3 text-sm font-semibold text-slate-900 after:h-px after:flex-1 after:bg-slate-200">All saved prices for {viewRow.name}</h3>
              <dl className="rounded-xl border border-slate-200 divide-y divide-slate-100">
                {same.map((r) => (
                  <div key={r.id} className={`flex justify-between gap-4 px-4 py-2.5 text-sm ${r.id === viewRow.id ? 'bg-blue-50/60' : ''}`}>
                    <dt className="text-slate-500">{r.bill_only ? 'Whole stay' : r.kind === 'hotel' ? `${r.people} ${r.people === 1 ? 'person' : 'people'}` : 'Per piece'}{r.source_event_name ? ` · ${r.source_event_name}` : ''}</dt>
                    <dd className="font-medium tabular-nums text-slate-900">{r.bill_only ? billText(r) : rupees(r.price)}</dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })()}
      </DetailDrawer>

      <PdfPreviewModal isOpen={!!preview} onClose={() => setPreview(null)} fileUrl={preview?.url || ''} fileName={preview?.name || ''} />
      <Modal isOpen={!!form} onClose={() => setForm(null)} title={`${form?.id ? 'Edit' : 'Add'} ${hotel ? 'hotel' : 'gift'} price`}
        footer={<><Button variant="outline" onClick={() => setForm(null)}>Cancel</Button><Button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button></>}>
        {form && (
          <div className="space-y-3">
            <Input label={hotel ? 'Hotel name' : 'Gift name'} value={form.v.name} onChange={(e) => set('name', e.target.value)} />
            {hotel && (
              <Input label="City / address" value={form.v.location} onChange={(e) => set('location', e.target.value)} />
            )}
            <div className="grid grid-cols-2 gap-3">
              {hotel && (
                <Input label="People in the room" type="number" min={1} max={20} value={form.v.people} onChange={(e) => set('people', e.target.value)} />
              )}
              <Input containerClassName={hotel ? '' : 'col-span-2'} label={hotel ? 'Price per night (₹)' : 'Price per piece (₹)'} type="number" min={0} value={form.v.price} onChange={(e) => set('price', e.target.value)} />
            </div>
            <Input label="Note (optional)" value={form.v.note} onChange={(e) => set('note', e.target.value)} />
          </div>
        )}
      </Modal>
      <ConfirmModal isOpen={!!removeRow} onClose={() => setRemoveRow(null)} onConfirm={remove} title="Delete this price?"
        message={removeRow ? `${removeRow.name} (${rupees(removeRow.price)}) will be removed from the price book. Events are not affected.` : ''} confirmLabel="Delete" variant="danger" />
    </PageLayout>
  );
};

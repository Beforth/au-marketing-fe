import React, { useState } from 'react';
import { CurrencyInput, DatePicker } from '../befui/adapters';
import { Button } from '../ui/Button';
import { FilePicker } from '../ui/FilePicker';
import { Modal } from '../ui/Modal';
import { useApp } from '../../App';
import { marketingAPI, type Lead } from '../../lib/marketing-api';

const pad = (n: number) => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
/** The picked day at the current time, as ISO */
const atCurrentTime = (date: string) => {
  const now = new Date();
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d, now.getHours(), now.getMinutes(), now.getSeconds()).toISOString();
};

/** Closed value, Won date and the PO file, saved together: either everything is saved or nothing is. Mount it to open it. */
export const MarkWonModal: React.FC<{
  leadId: number;
  statusId: number;
  /** May change the Won date */
  canBackdate: boolean;
  onClose: () => void;
  onWon: (lead: Lead) => void;
}> = ({ leadId, statusId, canBackdate, onClose, onWon }) => {
  const { showToast } = useApp();
  const [closedValue, setClosedValue] = useState('');
  const [wonDate, setWonDate] = useState(today);
  const [po, setPo] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null); // null = not saving
  const saving = progress !== null;

  const value = parseFloat(closedValue.replace(/,/g, ''));
  const backdated = canBackdate && !!wonDate && wonDate !== today();
  const ready = value >= 0 && !!po && !(backdated && wonDate > today());

  const submit = async () => {
    if (!po) return;
    setProgress(0);
    try {
      const lead = await marketingAPI.markLeadWon(leadId, {
        statusId,
        closedValue: value,
        closedAt: backdated ? atCurrentTime(wonDate) : undefined,
        po,
      }, setProgress);
      showToast(backdated ? 'Lead marked as Won with a backdated Won date' : 'Lead marked as Won', 'success');
      onWon(lead);
    } catch (err: any) {
      showToast(err.message || 'Failed to mark the lead as Won', 'error'); // the popup stays open, so nothing has to be typed again
      setProgress(null);
    }
  };
  const close = () => { if (!saving) onClose(); };

  return (
    <Modal
      isOpen
      onClose={close}
      title="Mark lead as Won"
      contentClassName="max-w-3xl"
      footer={
        <div className="flex flex-col gap-2 w-full">
          {saving && (
            <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
              <div className="bg-blue-600 h-1 rounded-full transition-all duration-300 ease-out" style={{ width: `${progress}%` }} />
            </div>
          )}
          <div className="flex justify-end gap-2 w-full">
            <Button variant="outline" size="sm" onClick={close} disabled={saving}>Cancel</Button>
            <Button size="sm" onClick={submit} disabled={saving || !ready}>{saving ? `Uploading (${progress}%)...` : 'Submit'}</Button>
          </div>
        </div>
      }
    >
      <div className="grid items-start gap-3 sm:grid-cols-2">
        <CurrencyInput allowDecimal label="Closed value (required)" placeholder="e.g. 50,000" value={closedValue} onChange={setClosedValue} />
        {canBackdate && <DatePicker label="Won date" value={wonDate} onChange={(v) => setWonDate(v || '')} maxDate={today()} />}
      </div>
      {canBackdate && (
        <p className="mt-2 text-xs text-slate-500">
          Change the date only if the lead was won earlier.
        </p>
      )}
      <div className="mt-4">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">PO file (required)</span>
        <FilePicker aria-label="PO file (required)" file={po} onPick={setPo} accept=".pdf,.doc,.docx,.xls,.xlsx,image/*" />
      </div>
    </Modal>
  );
};

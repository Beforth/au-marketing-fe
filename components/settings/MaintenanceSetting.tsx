import React, { useState } from 'react';
import { useApp } from '../../App';
import { marketingAPI } from '../../lib/marketing-api';
import { backWhen, indiaDay, timeLeft } from '../../lib/maintenance';
import { Badge } from '../befui/badge';
import { Button } from '../befui/button';
import { Checkbox } from '../befui/checkbox';
import { ConfirmModal } from '../ui/ConfirmModal';
import { DatePicker } from '../ui/DatePicker';
import { useMaintenance } from '../MaintenanceGate';

/** Settings > Maintenance: tick to close the app for everyone except super admins, untick to open it again; then Save. */
export const MaintenanceSetting: React.FC = () => {
  const { showToast } = useApp();
  const { status, setStatus } = useMaintenance();
  const upcoming = !!status.back_to && !!timeLeft(status.back_to);
  const [close, setClose] = useState(status.closed);
  const [from, setFrom] = useState(upcoming ? status.back_from! : indiaDay(2));
  const [to, setTo] = useState(upcoming ? status.back_to! : `${indiaDay(3)}T18:00`);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrong = !close ? '' : to.slice(0, 10) < from ? "The last day can't be before the first day" : !timeLeft(to) ? 'Choose a time that has not passed' : '';
  const changed = close !== status.closed || (close && (from !== status.back_from || to !== status.back_to));

  const save = async () => {
    setBusy(true);
    try {
      setStatus(await marketingAPI.saveMaintenance({ closed: close, back_from: to.slice(0, 10) < from ? to.slice(0, 10) : from, back_to: to }));
      showToast(!close ? 'The app is open for everyone' : status.closed ? 'Saved' : 'The app is closed for everyone except super admins', 'success');
    } catch (e: any) {
      showToast(e?.message || 'Could not save', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <h3 className="text-base font-semibold text-bf-foreground">Close the app for cleaning</h3>
        <Badge variant={status.closed ? 'warning' : 'success'} dot>{status.closed ? 'Closed now' : 'Open now'}</Badge>
      </div>
      <div className="flex items-start gap-3 rounded-bf-md border border-bf-border p-4">
        <Checkbox id="close-app" checked={close} onCheckedChange={setClose} disabled={busy} className="mt-0.5" />
        <label htmlFor="close-app" className="cursor-pointer text-sm">
          <span className="block font-medium text-slate-900">Close the app for everyone except super admins</span>
          <span className="mt-0.5 block text-slate-600">They see a "We're cleaning up our data" screen on every page, and reminders wait. Untick and save to open the app again; it does not open by itself.</span>
        </label>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <DatePicker label="Expected back from" value={from} minDate={indiaDay()} disabled={!close} onChange={(v) => v && setFrom(v)} />
        <DatePicker label="At the latest by (date and time)" value={to} minDate={from} showTime disabled={!close} onChange={(v) => v && setTo(v)} />
      </div>
      {wrong ? <p role="alert" className="mt-2 text-sm text-bf-destructive">{wrong}</p>
        : close && <p className="mt-2 text-sm text-slate-600">The screen will say: Expected back {backWhen(from, to)}</p>}
      <div className="mt-5 border-t border-bf-border pt-4">
        <Button loading={busy} disabled={!changed || !!wrong} onClick={() => (close && !status.closed ? setAsking(true) : save())}>Save</Button>
      </div>
      <ConfirmModal isOpen={asking} onClose={() => setAsking(false)} variant="danger" title="Close the app for everyone?" confirmLabel="Close the app"
        message="Only super admins can use it until you open it again. Anyone filling in a form now will lose what they typed."
        onConfirm={async () => { await save(); setAsking(false); }} />
    </div>
  );
};

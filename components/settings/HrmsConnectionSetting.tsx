import React, { useEffect, useState } from 'react';
import { Check, Copy, RefreshCw, Unlink } from 'lucide-react';
import { useApp } from '../../App';
import { API_CONFIG } from '../../lib/api';
import { marketingAPI, HrmsConnection } from '../../lib/marketing-api';
import { Badge } from '../befui/badge';
import { Button } from '../befui/button';
import { Input } from '../ui/Input';

const ADDRESS = `${API_CONFIG.BASE_URL}/api/hrms/webhook`;
const when = (d?: string | null) => (d ? new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
const EVENT: Record<string, string> = { test: 'Test message', 'employee.status': 'Employee status' };

const Step: React.FC<{ n: number; title: string; children?: React.ReactNode }> = ({ n, title, children }) => (
  <li className="flex gap-3">
    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-bf-primary-soft text-xs font-semibold text-bf-primary">{n}</span>
    <div className="min-w-0 flex-1 space-y-2">
      <p className="text-sm leading-6 text-slate-900">{title}</p>
      {children}
    </div>
  </li>
);

/** Settings > HRMS Connection: copy our address into HRMS, paste the key HRMS made. Super admin only. */
export const HrmsConnectionSetting: React.FC = () => {
  const { showToast } = useApp();
  const [conn, setConn] = useState<HrmsConnection | null>(null);
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState<'save' | 'refresh' | 'remove' | null>(null);
  const [copied, setCopied] = useState(false);

  const run = async (what: 'save' | 'refresh' | 'remove', call: () => Promise<HrmsConnection>, done?: string) => {
    setBusy(what);
    try {
      setConn(await call());
      if (done) { showToast(done, 'success'); setSecret(''); }
    } catch (e: any) {
      showToast(e?.message || 'Could not reach the HRMS connection settings', 'error');
    } finally {
      setBusy(null);
    }
  };
  useEffect(() => { run('refresh', () => marketingAPI.getHrmsConnection()); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ADDRESS);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Could not copy. Select the address and copy it.', 'error');
    }
  };

  return (
    <div className="max-w-2xl">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold text-bf-foreground">Connect HRMS</h3>
          {conn && (
            <Badge variant={!conn.connected ? 'default' : conn.last_message_at ? 'success' : 'warning'} dot>
              {!conn.connected ? 'Not connected' : conn.last_message_at ? 'Connected' : 'Waiting for a test'}
            </Badge>
          )}
          <p className="w-full text-sm text-slate-600">When someone is made inactive in HRMS, they are removed from their domains and regions here. Their leads stay.</p>
        </div>
        <ol className="space-y-5">
          <Step n={1} title="Our webhook address. Copy it and paste it in HRMS > Settings > Webhooks.">
            <div className="flex items-center gap-2">
              <code className="min-w-0 flex-1 select-all break-all rounded-bf-md border border-bf-border bg-bf-muted px-3 py-2 text-xs text-slate-900">{ADDRESS}</code>
              <Button variant="outline" size="sm" onClick={copy}>{copied ? <Check /> : <Copy />}{copied ? 'Copied' : 'Copy'}</Button>
            </div>
          </Step>
          <Step n={2} title={conn?.connected ? `A key is saved (ends in ${conn.secret_end}). Paste a new one only if you made a new key in HRMS.` : 'HRMS shows a secret key. Paste it here and save.'}>
            <form className="flex items-start gap-2" onSubmit={(e) => { e.preventDefault(); if (secret.trim()) run('save', () => marketingAPI.saveHrmsConnection(secret), 'Secret key saved'); }}>
              <div className="min-w-0 flex-1">
                <Input type="password" autoComplete="off" aria-label="Secret key" placeholder="Secret key from HRMS" value={secret} onChange={(e) => setSecret(e.target.value)} />
              </div>
              <Button type="submit" size="sm" disabled={!secret.trim()} loading={busy === 'save'}>Save</Button>
            </form>
          </Step>
          <Step n={3} title="Click Send test in HRMS, then check here.">
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 text-sm text-slate-600">
                {conn?.last_message_at ? `Last message: ${EVENT[conn.last_event || ''] || conn.last_event}, ${when(conn.last_message_at)}` : 'No message from HRMS yet.'}
              </p>
              <Button variant="outline" size="sm" loading={busy === 'refresh'} onClick={() => run('refresh', () => marketingAPI.getHrmsConnection())}><RefreshCw />Check</Button>
            </div>
          </Step>
        </ol>
        {conn?.connected && (
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-bf-border pt-4">
            <p className="text-xs text-slate-600">Key saved by {conn.saved_by || 'an admin'}, {when(conn.saved_at)}</p>
            <Button variant="outline" size="sm" loading={busy === 'remove'} onClick={() => run('remove', () => marketingAPI.removeHrmsConnection(), 'HRMS disconnected')}><Unlink />Disconnect</Button>
          </div>
        )}
    </div>
  );
};

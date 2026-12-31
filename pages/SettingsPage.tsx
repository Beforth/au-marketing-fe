import { Checkbox } from '../components/befui/checkbox';
import React, { useState, useEffect } from 'react';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { HrmsConnectionSetting } from '../components/settings/HrmsConnectionSetting';
import { MaintenanceSetting } from '../components/settings/MaintenanceSetting';
import { useSearchParams } from 'react-router-dom';
import { useRestorableState } from '../hooks/useListMemory';
import {
  EyeIcon as Eye,
  UserIcon as User,
  BellIcon as Bell,
  ShieldIcon as Shield,
  GlobeIcon as Globe,
  MonitorIcon as Monitor,
  MailIcon as Mail,
  RefreshIcon as RefreshCw,
  LinkIcon as Link2,
  UnlinkIcon as Unlink,
  HistoryIcon as History,
  SearchIcon as Search,
  ChevronDownIcon as ChevronDown,
  ChevronUpIcon as ChevronUp,
  ChevronRightIcon as ChevronRight,
  FingerprintIcon as Fingerprint,
  SettingsIcon as Settings,
  UsersIcon as Users,
  TagIcon as Tag,
  CalendarDaysIcon as CalendarDays,
  PlusIcon as Plus,
  FileTextIcon as FileText,
} from '../components/befui/icons';
import { useApp } from '../App';
import { VersionsSettings } from '../components/ui/VersionsSettings';
import { WorkOrderFormatsSettings } from '../components/settings/WorkOrderFormatsSettings';
import { PageLayout } from '../components/layout/PageLayout';
import { AuditLogsPanel } from '../components/audit/AuditLogsPanel';
import { SearchInput } from '../components/ui/SearchInput';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Input,
  Label,
  Badge,
  Separator,
  Switch,
  Breadcrumb,
  BreadcrumbItem,
  SegmentToggle,
} from '../UI';
import { Select } from '../components/befui/adapters';
import { Button as BefButton } from '../components/befui/button';
import { Badge as BefBadge } from '../components/befui/badge';
import { Segmented } from '../components/befui/segmented';
import { Alert } from '../components/befui/alert';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { refreshUserInfo, selectUser, selectEmployee, selectHasPermission } from '../store/slices/authSlice';
import { marketingAPI, InactiveEmployee, MarketingEmployee, MarketingSettingsPayload } from '../lib/marketing-api';
import { resolveHrmsMediaUrl } from '../lib/hrms-rbac';
import { Avatar } from '../components/ui/Avatar';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/befui/table';

type SettingsTab = 'Profile' | 'Audit Logs' | 'Versions' | 'Visibility' | 'Approvals' | 'Work Order Formats' | 'HRMS Connection' | 'Maintenance';

const TAB_DESCRIPTIONS: Record<SettingsTab, string> = {
  Profile: 'Your account and connected services.',
  'Audit Logs': 'Who did what, and when.',
  Versions: 'App versions and release notes.',
  Visibility: 'Who can see past-quarter progress.',
  Approvals: 'Which approvals are needed on orders and work orders.',
  'Work Order Formats': 'The standard work order for each equipment: lines, usual values, documentation and sign-off.',
  'HRMS Connection': 'Our webhook address, and the secret key from HRMS.',
  Maintenance: 'Close the app while data is being cleaned, and open it again.',
};

/** Tab colours (full class names so Tailwind sees them). */
const TAB_COLOR: Record<SettingsTab, { line: string; tint: string }> = {
  'Profile': { line: 'border-blue-500', tint: 'bg-blue-50/60' },
  'Audit Logs': { line: 'border-amber-500', tint: 'bg-amber-50/60' },
  'Versions': { line: 'border-violet-500', tint: 'bg-violet-50/60' },
  'Visibility': { line: 'border-teal-500', tint: 'bg-teal-50/60' },
  'Approvals': { line: 'border-rose-500', tint: 'bg-rose-50/60' },
  'Work Order Formats': { line: 'border-orange-500', tint: 'bg-orange-50/60' },
  'HRMS Connection': { line: 'border-sky-500', tint: 'bg-sky-50/60' },
  'Maintenance': { line: 'border-yellow-500', tint: 'bg-yellow-50/60' },
};

/** One settings row: icon, title + one line, actions on the right. */
const SettingRow: React.FC<{ icon: React.ReactNode; title: string; desc: string; children: React.ReactNode }> = ({ icon, title, desc, children }) => (
  <div className="flex flex-wrap items-center gap-3 px-4 py-3">
    <div className="flex size-9 shrink-0 items-center justify-center rounded-bf-md bg-bf-primary-soft text-bf-primary">{icon}</div>
    <div className="min-w-0 flex-1">
      <div className="text-sm font-semibold text-bf-foreground">{title}</div>
      <div className="truncate text-sm text-slate-600">{desc}</div>
    </div>
    <div className="flex items-center gap-2">{children}</div>
  </div>
);

const NO_SKIPS = { skip_order_terms: false, skip_work_order: false };

/** Skip switches for testing: on = sending approves straight away, without the approvers set in HRMS. */
const ApprovalsSettings: React.FC = () => {
  const { showToast } = useApp();
  const [skips, setSkips] = useState<typeof NO_SKIPS | null>(null); // null until the saved values are here, so Save can never overwrite them with blanks
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    marketingAPI.getMarketingSettings().then((s) => setSkips({ ...NO_SKIPS, ...s.approvals })).catch((e: any) => showToast(e?.message || 'Could not load the approval settings', 'error'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    if (!skips) return;
    setSaving(true);
    try {
      const saved = await marketingAPI.updateMarketingSettings({ ...(await marketingAPI.getMarketingSettings()), approvals: skips });
      setSkips({ ...NO_SKIPS, ...saved.approvals });
      window.dispatchEvent(new CustomEvent('marketing:settings-version-changed'));
      showToast('Approval settings saved', 'success');
    } catch (e: any) {
      showToast(e?.message || 'Could not save the approval settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const row = (key: keyof typeof NO_SKIPS, icon: React.ReactNode, title: string, desc: string) => (
    <SettingRow icon={icon} title={title} desc={desc}>
      <Switch aria-label={title} checked={!!skips?.[key]} disabled={!skips || saving} onChange={(e) => { const on = e.target.checked; setSkips((s) => s && { ...s, [key]: on }); }} />
    </SettingRow>
  );
  return (
    <div className="space-y-5">
      <Alert variant="warning" title="For testing only">While a switch is on, nobody checks what is sent: it is approved straight away. Keep both off on the live site.</Alert>
      <div className="divide-y divide-bf-border rounded-bf-lg border border-bf-border">
        {row('skip_order_terms', <FileText />, 'Skip order terms approval', 'Order terms are approved as soon as they are sent.')}
        {row('skip_work_order', <Shield />, 'Skip work order approval', 'A work order is approved as soon as it is sent.')}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">Anything already waiting for approval still needs its approver.</p>
        <BefButton size="sm" className="px-6" onClick={save} loading={saving} disabled={!skips || saving}>Save</BefButton>
      </div>
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const { showToast } = useApp();
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAppSelector(selectUser);
  const employee = useAppSelector(selectEmployee);

  const [activeTab, setActiveTab] = useRestorableState<SettingsTab>('settings:activeTab', 'Profile'); // Back from a lead returns to the same tab
  // /settings?tab=Maintenance, from the "app is closed" strip
  useEffect(() => {
    if (searchParams.get('tab') !== 'Maintenance') return;
    setActiveTab('Maintenance');
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]); // eslint-disable-line react-hooks/exhaustive-deps
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshingPermissions, setIsRefreshingPermissions] = useState(false);
  const [emailConnection, setEmailConnection] = useState<{ connected: boolean; email?: string } | null>(null);
  const [emailConnectionLoading, setEmailConnectionLoading] = useState(false);
  const [connectEmailLoading, setConnectEmailLoading] = useState(false);
  const [disconnectEmailLoading, setDisconnectEmailLoading] = useState(false);
  const [isSyncingHRMS, setIsSyncingHRMS] = useState(false);
  const [syncResults, setSyncResults] = useState<{
    employees: MarketingEmployee[];
    created: number;
    updated: number;
    synced: number;
  } | null>(null);
  const [syncResultsOpen, setSyncResultsOpen] = useState(true);
  const [inactiveEmployees, setInactiveEmployees] = useState<InactiveEmployee[]>([]);
  const canSyncHRMS = useAppSelector(selectHasPermission('marketing.admin'));

  // Visibility settings state
  const [visibilityUsers, setVisibilityUsers] = useState<any[]>([]);
  const [visibilityAssignments, setVisibilityAssignments] = useState<{ quarter: string; user_ids: number[]; user_details?: { id: number; first_name: string; last_name: string; role: string }[] }[]>([]);
  const [visibilitySelectedUserIds, setVisibilitySelectedUserIds] = useState<number[]>([]);
  const [visibilitySearch, setVisibilitySearch] = useState('');
  const [visibilityQuarter, setVisibilityQuarter] = useState('Q1');
  const [visibilityLoading, setVisibilityLoading] = useState(false);
  const [visibilitySaving, setVisibilitySaving] = useState(false);
  const canManageVisibility = useAppSelector(selectHasPermission('marketing.admin'));
  const hasManageFormats = useAppSelector(selectHasPermission('marketing.manage_work_order_format'));
  const canManageFormats = canManageVisibility || hasManageFormats; // Work Order Formats tab

  const canViewAuditLogs = useAppSelector(selectHasPermission('marketing.admin')) || useAppSelector(selectHasPermission('marketing.view_reports'));

  // Profile display from cached auth (no profile API call for basic info)
  const displayName = employee
    ? `${employee.first_name} ${employee.last_name}`.trim()
    : user
      ? `${user.first_name} ${user.last_name}`.trim() || user.username
      : 'User';
  const displayEmail = (user?.email || employee?.email || '').trim();
  const displayRole = employee?.designation || employee?.department || user?.username || '';

  // Handle redirect after Google OAuth callback
  useEffect(() => {
    const connected = searchParams.get('email_connected');
    const message = searchParams.get('message');
    if (connected === 'success') {
      showToast('Email connected successfully. You can send emails from your account.', 'success');
      setSearchParams((prev: URLSearchParams) => {
        const next = new URLSearchParams(prev);
        next.delete('email_connected');
        next.delete('message');
        return next;
      });
      setEmailConnection({ connected: true });
      setEmailConnectionLoading(false);
    } else if (connected === 'error') {
      const msg =
        message === 'redirect_uri_mismatch'
          ? 'Redirect URI mismatch: add your callback URL in Google Cloud Console and set BACKEND_PUBLIC_URL if using Docker.'
          : message === 'exchange_failed'
            ? 'Token exchange failed. Check that the callback URL in Google Console matches exactly (e.g. http://localhost:8003/api/auth/email/callback).'
            : 'Email connection failed.';
      showToast(msg, 'error');
      setSearchParams((prev: URLSearchParams) => {
        const next = new URLSearchParams(prev);
        next.delete('email_connected');
        next.delete('message');
        return next;
      });
      setEmailConnectionLoading(false);
    }
  }, [searchParams, showToast, setSearchParams]);

  // Load email connection status when Profile tab is active
  useEffect(() => {
    if (activeTab !== 'Profile') return;
    setEmailConnectionLoading(true);
    marketingAPI
      .getEmailConnection()
      .then(setEmailConnection)
      .catch(() => setEmailConnection({ connected: false }))
      .finally(() => setEmailConnectionLoading(false));
  }, [activeTab]);

  // Load visibility data when tab is active
  useEffect(() => {
    if (activeTab !== 'Visibility' || !canManageVisibility) return;
    setVisibilityLoading(true);

    const fetchHrmsUsers = marketingAPI
      .getEmployees({ page: 1, page_size: 500, status: 'active' })
      .then((res) => (res.employees || []) as any[])
      .catch(() => [] as any[]);

    const fetchLocalUsers = marketingAPI
      .getLocalEmployees({ is_active: true, page_size: 500 })
      .then((res) => (res.items || []) as any[])
      .catch(() => [] as any[]);

    Promise.all([
      fetchHrmsUsers,
      fetchLocalUsers,
      marketingAPI.getMarketingSettings().catch((err: any) => {
        showToast(err?.message || 'Failed to load visibility settings', 'error');
        return null;
      }),
    ])
      .then(([hrmsUsers, localUsers, settings]) => {
        // Build role lookup from local marketing employees (keyed by hrms_employee_id and id)
        const roleMap = new Map<number, string>();
        localUsers.forEach((le: any) => {
          if (le.role) {
            if (le.hrms_employee_id) roleMap.set(le.hrms_employee_id, le.role);
            if (le.id) roleMap.set(le.id, le.role);
          }
        });
        // Enrich HRMS employees with role from local data
        const enriched = hrmsUsers.map((u: any) => ({
          ...u,
          role: u.role || roleMap.get(u.id) || roleMap.get(u.hrms_employee_id) || '',
        }));
        // Merge any local-only employees not present in HRMS list
        const hrmsIds = new Set(enriched.map((u: any) => u.id));
        localUsers.forEach((le: any) => {
          if (!hrmsIds.has(le.id) && !hrmsIds.has(le.hrms_employee_id)) {
            enriched.push(le);
          }
        });
        setVisibilityUsers(enriched);
        const access = (settings as any)?.past_quarter_access || [];
        setVisibilityAssignments(access);
      })
      .finally(() => setVisibilityLoading(false));
  }, [activeTab, canManageVisibility]);

  // Debounced search to query HRMS server live for Visibility tab
  useEffect(() => {
    if (activeTab !== 'Visibility' || !canManageVisibility || !visibilitySearch.trim()) return;
    const timer = setTimeout(() => {
      setVisibilityLoading(true);
      marketingAPI
        .getEmployees({ page: 1, page_size: 100, search: visibilitySearch.trim(), status: 'active' })
        .then((res) => {
          const newEmps = res.employees || [];
          if (newEmps.length > 0) {
            setVisibilityUsers((prev) => {
              const map = new Map(prev.map((e) => [e.id, e]));
              newEmps.forEach((e) => {
                if (!map.has(e.id)) map.set(e.id, e);
              });
              return Array.from(map.values());
            });
          }
        })
        .catch(() => {})
        .finally(() => setVisibilityLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [visibilitySearch, activeTab, canManageVisibility]);

  const handleSaveVisibility = async () => {
    setVisibilitySaving(true);
    try {
      const settings = await marketingAPI.getMarketingSettings();
      await marketingAPI.updateMarketingSettings({
        ...settings,
        past_quarter_access: visibilityAssignments,
      });
      window.dispatchEvent(new CustomEvent('marketing:settings-version-changed'));
      showToast('Visibility settings updated', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to save visibility settings', 'error');
    } finally {
      setVisibilitySaving(false);
    }
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      showToast(`${activeTab} preferences updated`, 'success');
    }, 800);
  };

  const handleConnectEmail = async () => {
    setConnectEmailLoading(true);
    try {
      const { url } = await marketingAPI.getEmailAuthorizeUrl();
      window.location.href = url;
    } catch (err: any) {
      showToast(err.message || 'Could not start email connection', 'error');
      setConnectEmailLoading(false);
    }
  };

  const handleDisconnectEmail = async () => {
    setDisconnectEmailLoading(true);
    try {
      await marketingAPI.disconnectEmail();
      setEmailConnection({ connected: false });
      showToast('Email disconnected', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not disconnect email', 'error');
    } finally {
      setDisconnectEmailLoading(false);
    }
  };

  const renderContent = () => {
    const sectionLabelStyle = "text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-2 before:h-px before:flex-1 before:bg-slate-100 after:h-px after:flex-1 after:bg-slate-100";
    
    switch (activeTab) {
      case 'Profile':
return (
          <div className="space-y-5 pb-16">
            {/* Who you are: one compact row */}
            <div className="flex items-center gap-4">
              <Avatar
                src={resolveHrmsMediaUrl(employee?.profile_picture || user?.profile_picture)}
                name={displayName}
                className="size-14 shrink-0 rounded-bf-lg bg-bf-muted text-lg font-semibold uppercase text-slate-500"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-base font-semibold text-bf-foreground">{displayName || '—'}</h3>
                  <BefBadge variant="success" dot>Active</BefBadge>
                </div>
                <p className="truncate text-sm text-slate-600">{[displayRole, displayEmail].filter(Boolean).join(' · ') || '—'}</p>
              </div>
            </div>

            {/* Settings rows: same layout for each (icon, title, one line, one action) */}
            <div>
              <h4 className="mb-2 text-sm font-semibold text-bf-foreground">Connected services</h4>
              <div className="divide-y divide-bf-border rounded-bf-lg border border-bf-border">
                <SettingRow icon={<Mail />} title="Gmail account"
                  desc={emailConnection?.connected && emailConnection.email ? `Connected as ${emailConnection.email}` : 'Connect to send automated follow-up emails.'}>
                  {emailConnectionLoading ? (
                    <div className="inline-block h-4 w-4 animate-spin rounded-full border-b-2 border-slate-300" />
                  ) : emailConnection?.connected ? (
                    <>
                      <BefBadge variant="success" dot>Connected</BefBadge>
                      <BefButton variant="outline" size="sm" onClick={handleDisconnectEmail} loading={disconnectEmailLoading}><Unlink />Disconnect</BefButton>
                    </>
                  ) : (
                    <BefButton size="sm" onClick={handleConnectEmail} loading={connectEmailLoading}><Link2 />Connect account</BefButton>
                  )}
                </SettingRow>

                {canSyncHRMS && (
                  <SettingRow icon={<Users />} title="HRMS employees" desc="Refresh employee details, and find people who are inactive in HRMS but still in a region.">
                    <BefButton
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                      setIsSyncingHRMS(true);
                      setSyncResults(null);
                      try {
                        const result = await marketingAPI.syncEmployeesFromHRMS();
                        setSyncResults({
                          employees: result.employees ?? [],
                          created: result.created,
                          updated: result.updated,
                          synced: result.synced,
                        });
                        if (result.employees && result.employees.length > 0) {
                          setVisibilityUsers((prev) => {
                            const map = new Map(prev.map((e) => [e.id, e]));
                            result.employees.forEach((e) => map.set(e.id, e));
                            return Array.from(map.values());
                          });
                        }
                        setSyncResultsOpen(true);
                        setInactiveEmployees(result.inactive ?? []);
                        showToast(`Synced ${result.synced} employees (${result.created} new, ${result.updated} updated)`, 'success');
                      } catch (err: any) {
                        showToast(err.message || 'HRMS sync failed', 'error');
                      } finally {
                        setIsSyncingHRMS(false);
                      }
                    }}
                      loading={isSyncingHRMS}
                    >
                      <RefreshCw />Sync employees
                    </BefButton>
                  </SettingRow>
                )}

                <SettingRow icon={<Shield />} title="Permissions" desc="Force refresh your access tokens and permissions.">
                  <BefButton
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      setIsRefreshingPermissions(true);
                      try {
                        const result = await dispatch(refreshUserInfo()).unwrap();
                        if (result) showToast('Sync complete', 'success');
                      } finally {
                        setIsRefreshingPermissions(false);
                      }
                    }}
                    loading={isRefreshingPermissions}
                  >
                    <RefreshCw />Clear cache
                  </BefButton>
                </SettingRow>
              </div>
            </div>

            {syncResults && syncResults.employees.length > 0 && (
                <div className="border border-slate-200 rounded-xl overflow-hidden mt-2">
                  <button
                    onClick={() => setSyncResultsOpen(!syncResultsOpen)}
                    className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-tight text-slate-700">
                      Synced Employees ({syncResults.employees.length})
                    </span>
                    {syncResultsOpen ? <ChevronUp className="text-slate-400" /> : <ChevronDown className="text-slate-400" />}
                  </button>
                  {syncResultsOpen && (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-left">Employee</TableHead>
                            <TableHead className="text-left">Role</TableHead>
                            <TableHead className="text-left">Domain / Region</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {syncResults.employees.map((emp) => (
                            <TableRow key={emp.id} className="last:border-0">
                              <TableCell className="text-slate-900 font-semibold">
                                {`${emp.first_name} ${emp.last_name}`.trim() || emp.email || emp.username || `ID ${emp.hrms_employee_id}`}
                              </TableCell>
                              <TableCell>
                                <BefBadge variant={emp.role === 'domain_head' || emp.role === 'domain_coordinator' ? 'info' : emp.role === 'region_head' || emp.role === 'region_coordinator' ? 'warning' : 'default'} className="capitalize">
                                  {emp.role ? emp.role.split('_').join(' ') : '—'}
                                </BefBadge>
                              </TableCell>
                              <TableCell className="text-slate-500">
                                {[emp.domain_name, emp.region_name].filter(Boolean).join(' / ') || '—'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                  <div className="px-4 py-2 bg-slate-50/50 border-t border-slate-200 text-[10px] font-semibold text-slate-400 text-right">
                    {syncResults.created} new &middot; {syncResults.updated} updated &middot; {syncResults.synced} total
                  </div>
                </div>
              )}
          </div>
        );

      case 'Audit Logs':
        return <AuditLogsPanel />;

      case 'Approvals':
        return canManageVisibility ? <ApprovalsSettings /> : null; // marketing.admin, same as Visibility

      case 'Work Order Formats':
        return canManageFormats ? <WorkOrderFormatsSettings /> : null;

      case 'HRMS Connection':
        return user?.is_superuser ? <HrmsConnectionSetting /> : null;

      case 'Maintenance':
        return user?.is_superuser ? <MaintenanceSetting /> : null;

      case 'Versions':
        return (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <VersionsSettings />
          </div>
        );

      case 'Visibility':
        if (!canManageVisibility) {
          return (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-300 mb-4 border border-slate-200">
                <Eye className="size-6" />
              </div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Access Restricted</p>
              <p className="text-sm text-slate-400 mt-2 max-w-xs">You don't have permission to manage visibility settings. Contact an administrator for access.</p>
            </div>
          );
        }
        const getVisibilityRoleLabel = (u: any) => {
          if (Array.isArray(u?.roles) && u.roles.length > 0) {
            const primary = u.roles.find((r: any) => r.is_primary) || u.roles[0];
            if (primary?.name) return primary.name;
          }
          if (u?.role_name) return u.role_name;
          if (typeof u?.primary_role === 'string' && u.primary_role) return u.primary_role;
          if (u?.primary_role?.name) return u.primary_role.name;
          if (typeof u?.role === 'string' && u.role) return u.role;
          if (u?.role?.name) return u.role.name;
          return 'Employee';
        };

        const filteredVisibilityUsers = visibilityUsers.filter((u) => {
          if (!visibilitySearch.trim()) return true;
          const q = visibilitySearch.toLowerCase().trim();
          const fullName = [u.first_name, u.last_name].filter(Boolean).join(' ').toLowerCase();
          const roleLabel = getVisibilityRoleLabel(u).toLowerCase();
          if (fullName.includes(q) || roleLabel.includes(q)) return true;
          return [u.first_name, u.last_name, u.email, u.username, u.role]
            .filter(Boolean)
            .some((f) => String(f).toLowerCase().includes(q));
        });
        const currentMonth = new Date().getMonth() + 1;
        const currentQ = currentMonth >= 4 && currentMonth <= 6 ? 1
          : currentMonth >= 7 && currentMonth <= 9 ? 2
          : currentMonth >= 10 && currentMonth <= 12 ? 3 : 4;
        const quarterOpts = [
          { value: 'Q1', label: `Q1 (Apr-Jun)${1 === currentQ ? ' — Now' : ''}`, disabled: currentQ <= 1 },
          { value: 'Q2', label: `Q2 (Jul-Sep)${2 === currentQ ? ' — Now' : ''}`, disabled: currentQ <= 2 },
          { value: 'Q3', label: `Q3 (Oct-Dec)${3 === currentQ ? ' — Now' : ''}`, disabled: currentQ <= 3 },
          { value: 'Q4', label: `Q4 (Jan-Mar)${4 === currentQ ? ' — Now' : ''}`, disabled: currentQ <= 4 },
        ];
        const selectedQuarterUsers = visibilityAssignments.find(a => a.quarter === visibilityQuarter)?.user_ids || [];
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h4 className="text-base font-semibold text-bf-foreground">Past quarter progress visibility</h4>
              <p className="mt-1 text-sm text-slate-600">
                Assign users who can see actual achieved data for each past quarter.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Quarter"
                value={visibilityQuarter}
                onChange={(v) => setVisibilityQuarter(String(v || 'Q1'))}
                options={quarterOpts}
                searchable={false}
                clearable={false}
                icon={<CalendarDays />}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <SearchInput
                  placeholder="Search users..."
                  value={visibilitySearch}
                  onChange={(e) => setVisibilitySearch(e.target.value)}
                  onClear={() => setVisibilitySearch('')}
                  containerClassName="flex-1 shadow-none"
                  inputSize="sm"
                />
                <BefButton
                  size="sm"
                  className="shrink-0"
                  onClick={async () => {
                    const ids = visibilitySelectedUserIds;
                    if (!ids.length) return;
                    const selectedObjs = visibilityUsers.filter(u => ids.includes(u.id));
                    const newDetails = selectedObjs.map(u => ({
                      id: u.id,
                      first_name: u.first_name || '',
                      last_name: u.last_name || '',
                      role: getVisibilityRoleLabel(u),
                    }));
                    setVisibilityAssignments((prev) => {
                      const existing = prev.find(a => a.quarter === visibilityQuarter);
                      if (existing) {
                        const existingDetails = existing.user_details || [];
                        const mergedDetailsMap = new Map(existingDetails.map(d => [d.id, d]));
                        newDetails.forEach(d => mergedDetailsMap.set(d.id, d));
                        return prev.map(a => a.quarter === visibilityQuarter
                          ? {
                              ...a,
                              user_ids: [...new Set([...a.user_ids, ...ids])],
                              user_details: Array.from(mergedDetailsMap.values()),
                            }
                          : a
                        );
                      }
                      return [...prev, { quarter: visibilityQuarter, user_ids: ids, user_details: newDetails }];
                    });
                    setVisibilitySelectedUserIds([]);
                    setVisibilitySearch('');
                  }}
                >
                  <Plus />Add {visibilitySelectedUserIds.length ? `(${visibilitySelectedUserIds.length})` : ''}
                </BefButton>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                {visibilityLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
                  </div>
                ) : filteredVisibilityUsers.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-xs font-semibold text-slate-400">No users found</p>
                  </div>
                ) : (
                  <div className="max-h-[240px] overflow-y-auto divide-y divide-slate-100">
                    {filteredVisibilityUsers.map((u) => {
                      const checked = visibilitySelectedUserIds.includes(u.id);
                      const alreadyAssigned = selectedQuarterUsers.includes(u.id);
                      return (
                        <label
                          key={u.id}
                          className={cn(
                            "flex items-center gap-3 px-4 py-2 cursor-pointer transition-colors",
                            alreadyAssigned ? "opacity-40 cursor-not-allowed" : "hover:bg-slate-50"
                          )}
                        >
                          <Checkbox checked={checked} disabled={alreadyAssigned} onCheckedChange={() => {
                              setVisibilitySelectedUserIds((prev) =>
                                prev.includes(u.id) ? prev.filter((id) => id !== u.id) : [...prev, u.id]
                              );
                            }} />
                          <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] font-bold shrink-0 uppercase">
                            {u.first_name?.[0]}{u.last_name?.[0]}
                          </div>
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span className="text-sm font-semibold text-slate-800 truncate">
                              {[u.first_name, u.last_name].filter(Boolean).join(' ') || u.username || `#${u.id}`}
                            </span>
                            <BefBadge className="shrink-0">{getVisibilityRoleLabel(u)}</BefBadge>
                          </div>
                          {alreadyAssigned && (
                            <BefBadge variant="success">Assigned</BefBadge>
                          )}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 flex items-center justify-between">
                <span>Assigned Users</span>
                <span className="text-[10px] text-slate-400">{visibilityAssignments.flatMap(a => a.user_ids).length} total</span>
              </div>
              {visibilityAssignments.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-xs font-semibold text-slate-400">No assignments yet</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {visibilityAssignments.map((a) => (
                    a.user_ids.map((uid) => {
                      const u = visibilityUsers.find(u => u.id === uid || u.hrms_employee_id === uid || u.employee_id === uid);
                      const detail = a.user_details?.find(d => d.id === uid);
                      const displayName = u ? [u.first_name, u.last_name].filter(Boolean).join(' ') || u.username
                        : detail ? [detail.first_name, detail.last_name].filter(Boolean).join(' ')
                        : `#${uid}`;
                      const displayRole = u ? getVisibilityRoleLabel(u) : detail?.role || '';
                      return (
                        <div key={`${a.quarter}-${uid}`} className="flex items-center justify-between px-4 py-2.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <BefBadge variant="info" className="shrink-0 font-semibold">{a.quarter}</BefBadge>
                            <span className="text-sm font-semibold text-slate-800 truncate">
                              {displayName}
                            </span>
                            {displayRole && (
                              <BefBadge className="shrink-0">{displayRole}</BefBadge>
                            )}
                          </div>
                          <button
                            onClick={() => {
                              setVisibilityAssignments((prev) => prev.map((x) =>
                                x.quarter === a.quarter
                                  ? {
                                      ...x,
                                      user_ids: x.user_ids.filter((id) => id !== uid),
                                      user_details: x.user_details?.filter((d) => d.id !== uid),
                                    }
                                  : x
                              ).filter((x) => x.user_ids.length > 0));
                            }}
                            className="text-rose-500 hover:text-rose-700 text-xs font-semibold shrink-0"
                          >
                            Remove
                          </button>
                        </div>
                      );
                    })
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <BefButton variant="ghost" size="sm" onClick={() => setVisibilityAssignments([])}>
                Clear all
              </BefButton>
              <BefButton onClick={handleSaveVisibility} loading={visibilitySaving} size="sm" className="px-6">
                Save
              </BefButton>
            </div>
          </div>
        );

      default:
        return (
          <div className="py-20 flex flex-col items-center justify-center text-center opacity-40">
             <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-300 mb-3 border border-slate-200 border-dashed">
                <Fingerprint className="size-6" />
             </div>
             <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Access Restricted</p>
             <p className="text-[10px] font-semibold text-slate-400 mt-1 uppercase">Contact administrator for access</p>
          </div>
        );
    }
  };

  const tabs: { label: SettingsTab; icon: any }[] = [
    { label: 'Profile', icon: User },
    { label: 'Audit Logs', icon: History },
    { label: 'Versions', icon: Tag },
    { label: 'Visibility', icon: Eye },
    { label: 'Approvals', icon: Shield },
    { label: 'Work Order Formats', icon: FileText },
    { label: 'HRMS Connection', icon: Link2 },
    { label: 'Maintenance', icon: Shield },
  ];

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'Settings', href: '/settings' },
    { label: activeTab }
  ];

  return (
    <PageLayout
      title="Settings"
      description={TAB_DESCRIPTIONS[activeTab]}
      breadcrumbs={breadcrumbs}
    >
      <div className="w-full space-y-4">
        {/* Tabs: each has its own colour, the open one is underlined */}
        <div role="tablist" aria-label="Settings sections" className="no-scrollbar flex max-w-full gap-1 overflow-x-auto border-b border-bf-border">
          {tabs
            .filter(t => (t.label !== 'Audit Logs' || canViewAuditLogs) && (t.label !== 'Versions' || canSyncHRMS) && ((t.label !== 'Visibility' && t.label !== 'Approvals') || canManageVisibility) && (t.label !== 'Work Order Formats' || canManageFormats) && ((t.label !== 'HRMS Connection' && t.label !== 'Maintenance') || user?.is_superuser))
            .map(t => {
              const on = activeTab === t.label;
              const c = TAB_COLOR[t.label];
              return (
                <button key={t.label} type="button" role="tab" aria-selected={on} onClick={() => setActiveTab(t.label)}
                  className={`-mb-px inline-flex shrink-0 items-center rounded-t-bf-md border-b-2 px-4 py-2.5 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-bf-ring/40 ${on ? `${c.line} ${c.tint} text-slate-900` : 'border-transparent text-slate-600 hover:bg-bf-muted/60 hover:text-slate-900'}`}>
                  {t.label}
                </button>
              );
            })}
        </div>

        <main className="w-full">
          {activeTab === 'Work Order Formats' ? (
            <div className="pt-1">{renderContent()}</div> // no card: the formats list and editor sit on the page background
          ) : (
            <Card className="rounded-2xl shadow-xs border-slate-200 overflow-hidden">
              <CardContent className="p-4 md:p-6 lg:p-8">
                {renderContent()}
              </CardContent>
            </Card>
          )}
        </main>
      </div>
      <ConfirmModal
        isOpen={inactiveEmployees.length > 0}
        onClose={() => setInactiveEmployees([])}
        onConfirm={async () => {
          try {
            const { removed } = await marketingAPI.removeInactiveEmployees(inactiveEmployees.map((e) => e.employee_id));
            showToast(`Removed ${removed} ${removed === 1 ? 'person' : 'people'} from their domains and regions`, 'success');
            setInactiveEmployees([]);
          } catch (err: any) {
            showToast(err.message || 'Could not remove them', 'error');
          }
        }}
        title="Inactive in HRMS"
        message={(
          <>
            <p>These people are inactive in HRMS but still have a place here. Remove them? Their leads, orders and quotations stay.</p>
            <ul className="mt-3 max-h-60 space-y-2 overflow-y-auto text-left">
              {inactiveEmployees.map((e) => (
                <li key={e.employee_id} className="rounded-bf-md border border-slate-200 px-3 py-2">
                  <b className="font-semibold text-slate-900">{e.name}</b>
                  <span className="block text-xs">{e.places.join(', ')}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        confirmLabel={`Remove ${inactiveEmployees.length}`}
        variant="danger"
      />
    </PageLayout>
  );
};


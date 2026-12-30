
import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { Popover, PopoverContent, PopoverTrigger } from '../befui/popover';
import { SIDEBAR_LINKS, SECONDARY_LINKS, SERVICE_LINKS } from '../../constants';
import { NavItem } from '../../types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout, selectUserDisplayName, selectEmployee, selectUser, selectHasPermission, selectPermissions, selectToken } from '../../store/slices/authSlice';
import { getDSRPermissions, DSR_PENDING_CHANGED_EVENT } from '../../lib/dsr-helpers';
import { VersionsModal } from '../VersionsModal';
import { AppSwitcher } from './AppSwitcher';
import { Avatar } from './Avatar';
import { ChevronRight, Clock, ShieldCheck, Hash, Users, Wrench, Briefcase, ClipboardCheck, FileSpreadsheet, ListTodo, CalendarDays, BookOpen, List, ChevronsUpDown, Settings, LifeBuoy, LogOut } from 'lucide-react';
import { API_CONFIG } from '../../lib/api';
import { resolveHrmsMediaUrl, hrmsRBACClient } from '../../lib/hrms-rbac';


// Menu rows, HRMS style: the open page is a solid pill; a page inside an open group is a light tint.
const ROW = 'w-full group flex items-center rounded-xl text-[13.5px] font-medium h-9 px-3 shrink-0 transition-colors duration-200';
const topRow = (active: boolean) => `${ROW} justify-between ${active ? 'bg-primary text-primary-foreground font-semibold' : 'text-foreground/80 hover:bg-secondary hover:text-foreground'}`;
const subRow = (active: boolean) => `flex items-center gap-2.5 w-full h-8 px-2.5 rounded-lg text-[13px] font-medium transition-colors duration-200 ${active ? 'bg-primary-soft text-primary font-semibold' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`;
// Each section has its own icon colour, as in HRMS.
const rowIcon = (active: boolean, tone = 'text-primary') => `shrink-0 ${active ? '' : tone}`;
const TONES: Record<string, string> = { '/events': 'text-violet-600', '/reports': 'text-cyan-600', '/my-team': 'text-violet-600', '/settings': 'text-pink-600', '/support': 'text-pink-600' };
const SUB_LIST = 'mt-0.5 ml-[22px] pl-2 border-l border-border space-y-0.5';

export const Sidebar: React.FC<{ collapsed?: boolean; onExpand?: () => void; mobileOpen?: boolean }> = ({ collapsed = false, onExpand, mobileOpen = false }) => {
  // In the icon rail a group has no room for its list, so clicking it opens the menu first.
  const toggleGroup = (set: React.Dispatch<React.SetStateAction<boolean>>) => {
    if (collapsed) { onExpand?.(); set(true); } else set(o => !o);
  };
  // Text stays in the page for screen readers when the rail hides it.
  const label = collapsed ? 'sr-only' : 'truncate';
  const location = useLocation();
  const [showChangelog, setShowChangelog] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [serviceOpen, setServiceOpen] = useState(false);
  const [workOpen, setWorkOpen] = useState(false);
  const [eventsOpen, setEventsOpen] = useState(false);
  const [appVersion, setAppVersion] = useState('v1.6.6');
  const [versionLoaded, setVersionLoaded] = useState(false);
  const userDisplayName = useAppSelector(selectUserDisplayName);
  const employee = useAppSelector(selectEmployee);
  const user = useAppSelector(selectUser);

  useEffect(() => {
    fetch(`${API_CONFIG.BASE_URL}/health`)
      .then(res => res.json())
      .then(data => {
        if (data.version) setAppVersion(`v${data.version}`);
      })
      .catch(() => {})
      .finally(() => {
        setVersionLoaded(true);
      });
  }, []);

  const changelogSeenKey = useMemo(
    () => `marketing_changelog_seen_${appVersion}_${user?.id ?? 'anon'}`,
    [appVersion, user?.id]
  );
  
  // Check each permission (codes must match HRMS; Domains tab uses rbac.view_domain_tab)
  const hasViewDomainTab = useAppSelector(selectHasPermission('rbac.view_domain_tab'));
  const hasViewDomain = useAppSelector(selectHasPermission('marketing.view_domain'));
  const hasViewContact = useAppSelector(selectHasPermission('marketing.view_contact'));
  const hasViewLead = useAppSelector(selectHasPermission('marketing.view_lead'));
  const hasViewWorkOrder = useAppSelector(selectHasPermission('marketing.view_work_order'));
  const hasViewCampaign = useAppSelector(selectHasPermission('marketing.view_campaign'));
  const hasViewCustomer = useAppSelector(selectHasPermission('marketing.view_customer'));

  const hasViewOrganization = useAppSelector(selectHasPermission('marketing.view_organization'));
  const hasViewReport = useAppSelector(selectHasPermission('marketing.view_report'));
  const hasViewMyTeam = useAppSelector(selectHasPermission('marketing.view_myteam'));
  const hasViewEvents = useAppSelector(selectHasPermission('marketing.view_events'));
  const hasViewPrices = useAppSelector(selectHasPermission('marketing.view_price_book'));
  const hasViewService = useAppSelector(selectHasPermission('service.view'));
  const hasAdmin = useAppSelector(selectHasPermission('marketing.admin'));

  const onEventsRoute = location.pathname.startsWith('/events');
  const onPriceBook = location.pathname.startsWith('/events/price-book');
  useEffect(() => {
    if (onEventsRoute) setEventsOpen(true);
  }, [onEventsRoute]);
  const onServiceRoute = location.pathname.startsWith('/service');
  // Admin only gets the blue highlight while you are on one of its pages (same rule as Service)
  const onAdminRoute = location.pathname.startsWith('/numbering-series') || location.pathname.startsWith('/roles');
  useEffect(() => {
    if (onServiceRoute) setServiceOpen(true);
  }, [onServiceRoute]);

  // HRMS Daily Service Reports — "Work & Approvals" group (docs/DSR_MODULE_INTEGRATION.md §9.1)
  const permissionCodes = useAppSelector(selectPermissions);
  const dsrPerms = useMemo(() => getDSRPermissions(permissionCodes, !!user?.is_superuser), [permissionCodes, user]);
  const canLogDsr = dsrPerms.canCreateIndoor || dsrPerms.canCreateOutdoor || dsrPerms.canCreateExpense;
  const canViewDsrHistory = canLogDsr || dsrPerms.canViewExpense || dsrPerms.canViewAllDSR
    || permissionCodes.includes('dsr.indoor_view') || permissionCodes.includes('dsr.outdoor_view');
  // "Pending for me" count badge on View DSR History (guide §9.1 sidebar badge / §3.7). Refreshes
  // every 5 min and right after an approve/reject elsewhere. 0 for non-approvers → no badge.
  const token = useAppSelector(selectToken);
  const [pendingForMe, setPendingForMe] = useState(0);
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const refresh = () => hrmsRBACClient.getPendingApprovals(token)
      .then(p => { if (!cancelled) setPendingForMe(p.dsr.length + p.expense.length); })
      .catch(() => {});
    refresh();
    const timer = setInterval(refresh, 5 * 60 * 1000);
    window.addEventListener(DSR_PENDING_CHANGED_EVENT, refresh);
    return () => { cancelled = true; clearInterval(timer); window.removeEventListener(DSR_PENDING_CHANGED_EVENT, refresh); };
  }, [token]);
  const workLinks = [
    ...(canLogDsr ? [{ title: 'Log DSR', href: '/daily-service-reports/new', icon: ClipboardCheck, badge: 0 }] : []),
    // Approvers always get the link, even without view permissions, so they can reach their queue.
    ...(canViewDsrHistory || pendingForMe > 0 ? [{ title: 'View DSR History', href: pendingForMe > 0 ? '/daily-service-reports?tab=pending' : '/daily-service-reports', icon: FileSpreadsheet, badge: pendingForMe }] : []),
    // HRMS To-Do tasks (anyone can be assigned one) — its own page, as in HRMS.
    { title: 'My To-Do', href: '/my-todo', icon: ListTodo, badge: 0 },
  ];
  const onWorkRoute = location.pathname.startsWith('/daily-service-reports') || location.pathname.startsWith('/my-todo');
  useEffect(() => {
    if (onWorkRoute) setWorkOpen(true);
  }, [onWorkRoute]);

  // Filter links based on permissions
  const filteredSidebarLinks = useMemo(() => {
    return SIDEBAR_LINKS.filter(link => {
      if (!link.permission) return true;
      switch (link.permission) {
        case 'rbac.view_domain_tab': return hasViewDomainTab;
        case 'marketing.view_domain': return hasViewDomain;
        case 'marketing.view_contact': return hasViewContact;
        case 'marketing.view_lead': return hasViewLead;
        case 'marketing.view_work_order': return hasViewLead || hasViewWorkOrder;
        case 'marketing.view_campaign': return hasViewCampaign;
        case 'marketing.view_customer': return hasViewCustomer;
        case 'marketing.view_organization': return hasViewOrganization;
        case 'marketing.view_database': return hasViewOrganization || hasViewCustomer || hasViewContact;
        case 'marketing.view_report': return hasViewReport;
        case 'marketing.view_myteam': return hasViewMyTeam;
        case 'marketing.view_events': return hasViewEvents;
        case 'marketing.admin': return hasAdmin;
        default: return true;
      }
    });
  }, [hasViewDomainTab, hasViewDomain, hasViewContact, hasViewLead, hasViewWorkOrder, hasViewCampaign, hasViewCustomer, hasViewOrganization, hasViewReport, hasViewMyTeam, hasViewEvents, hasAdmin]);

  // Filter secondary links (Settings and Support don't need permissions for now)
  const filteredSecondaryLinks = SECONDARY_LINKS;
  
  // Get designation or role for subtitle
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [accountOpen, setAccountOpen] = useState(false);
  const menuRow = 'flex w-full items-center gap-2.5 rounded-bf-md px-2.5 py-2 text-left text-sm font-medium transition-colors hover:bg-bf-secondary focus-visible:bg-bf-secondary focus-visible:outline-none';

  // Live clock for the profile card ("3:49 pm • 29 Sept")
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  const clockLabel = `${now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase()} • ${now.getDate()} ${now.toLocaleString('en-IN', { month: 'short' })}`;

  const getUserRole = () => {
    if (user?.is_superuser) {
      return 'Super Admin';
    }
    if (employee?.designation) {
      return employee.designation;
    }
    return 'User';
  };

  const closeChangelog = () => {
    try {
      localStorage.setItem(changelogSeenKey, '1');
    } catch {
      // ignore storage failures
    }
    setShowChangelog(false);
  };

  useEffect(() => {
    if (!user?.id || !versionLoaded) return;
    try {
      const seen = localStorage.getItem(changelogSeenKey);
      if (!seen) {
        setShowChangelog(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [user?.id, versionLoaded, changelogSeenKey]);

  return (
    <aside className={`fixed left-3 top-3 bottom-3 z-50 lg:z-30 flex flex-col overflow-hidden rounded-2xl border border-border bg-card lg:bg-card/85 lg:backdrop-blur-xl shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.12)] transition-[width,transform] duration-[250ms] ${collapsed ? 'w-[3.75rem]' : 'w-64'} ${mobileOpen ? '' : 'max-lg:-translate-x-[calc(100%+1rem)] max-lg:invisible'}`}>
      <div className={`flex flex-col h-full ${collapsed ? 'p-2' : 'p-3'}`}>
        <div className={`flex h-16 shrink-0 items-center gap-2.5 border-b border-border mb-2 ${collapsed ? 'justify-center -mx-2 -mt-2' : 'px-4 -mx-3 -mt-3'}`}>
          <Link to="/" className="shrink-0 hover:opacity-80 transition-colors" aria-label="S&M Hub home">
            <img src="/aureole-logo.png" alt="Aureole" className="h-10 w-auto max-w-10 object-contain" />
          </Link>
          <div className={collapsed ? 'hidden' : 'contents'}><AppSwitcher currentName="S&M Hub" /></div>
          <button
            type="button"
            onClick={() => setShowChangelog(true)}
            className={`ml-auto rounded-md border border-primary/20 bg-primary-soft px-1.5 py-0.5 text-[11px] font-bold text-primary hover:bg-primary-ring transition-colors ${collapsed ? 'hidden' : ''}`}
            title="View changelog"
          >
            {appVersion}
          </button>
        </div>

        {/* flex-1 + min-h-0 + overflow: the menu scrolls when it's taller than the screen; logo and bottom section stay put */}
        <nav className="space-y-1 flex-1 min-h-0 overflow-y-auto overflow-x-hidden sidebar-scroll">
          <p className={`px-3 text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-2 mt-1 ${collapsed ? 'sr-only' : ''}`}>Main Menu</p>
          {filteredSidebarLinks.map((item) => item.href === '/events' && hasViewPrices ? (
            // Events turns into a group once the user can also see the Price Book
            <div key={item.title}>
              <button
                type="button"
                onClick={() => toggleGroup(setEventsOpen)}
                title={collapsed ? 'Events' : undefined}
                className={topRow(onEventsRoute)}
              >
                <div className="flex items-center gap-3">
                  <CalendarDays size={18} strokeWidth={onEventsRoute ? 2.2 : 1.8} className={rowIcon(onEventsRoute, 'text-violet-600')} />
                  <span className={label}>Events</span>
                </div>
                <ChevronRight size={14} className={`transition-transform duration-200 ${collapsed ? 'hidden' : ''} ${eventsOpen ? 'rotate-90' : ''}`} />
              </button>
              {eventsOpen && !collapsed && (
                <div className={SUB_LIST}>
                  {([
                    { title: 'All Events', href: '/events', icon: List, active: onEventsRoute && !onPriceBook },
                    { title: 'Price Book', href: '/events/price-book', icon: BookOpen, active: onPriceBook },
                  ]).map((link) => (
                    <NavLink
                      key={link.href}
                      to={link.href}
                      className={subRow(link.active)}
                    >
                      <link.icon size={15} strokeWidth={link.active ? 2.2 : 1.8} className="shrink-0" />
                      {link.title}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <SidebarItem key={item.title} item={item} collapsed={collapsed} />
          ))}

          {hasViewService && (
            <div>
              <button
                type="button"
                onClick={() => toggleGroup(setServiceOpen)}
                title={collapsed ? 'Service' : undefined}
                className={topRow(serviceOpen && onServiceRoute)}
              >
                <div className="flex items-center gap-3">
                  <Wrench
                    size={18}
                    strokeWidth={serviceOpen && onServiceRoute ? 2.2 : 1.8}
                    className={rowIcon(serviceOpen && onServiceRoute, 'text-success')}
                  />
                  <span className={label}>Service</span>
                </div>
                <ChevronRight size={14} className={`transition-transform duration-200 ${collapsed ? 'hidden' : ''} ${serviceOpen ? 'rotate-90' : ''}`} />
              </button>
              {serviceOpen && !collapsed && (
                <div className={SUB_LIST}>
                  {SERVICE_LINKS.map((link) => (
                    <NavLink
                      key={link.href}
                      to={link.href}
                      className={({ isActive }) => subRow(isActive)}
                    >
                      {({ isActive }) => (
                        <>
                          <link.icon size={15} strokeWidth={isActive ? 2.2 : 1.8} className="shrink-0" />
                          {link.title}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          )}

          {workLinks.length > 0 && (
            <div>
              <button
                type="button"
                onClick={() => toggleGroup(setWorkOpen)}
                title={collapsed ? 'Work & Approvals' : undefined}
                className={topRow(workOpen && onWorkRoute)}
              >
                <div className="flex items-center gap-3">
                  <Briefcase
                    size={18}
                    strokeWidth={workOpen && onWorkRoute ? 2.2 : 1.8}
                    className={rowIcon(workOpen && onWorkRoute, 'text-warning')}
                  />
                  <span className={label}>Work & Approvals</span>
                  {collapsed && pendingForMe > 0 && <span className="absolute left-8 top-1 size-2 rounded-full bg-destructive" />}
                </div>
                <ChevronRight size={14} className={`transition-transform duration-200 ${collapsed ? 'hidden' : ''} ${workOpen ? 'rotate-90' : ''}`} />
              </button>
              {workOpen && !collapsed && (
                <div className={SUB_LIST}>
                  {workLinks.map((link) => (
                    <NavLink
                      key={link.href}
                      to={link.href}
                      end
                      className={({ isActive }) => subRow(isActive)}
                    >
                      {({ isActive }) => (
                        <>
                          <link.icon size={15} strokeWidth={isActive ? 2.2 : 1.8} className="shrink-0" />
                          {link.title}
                          {link.badge > 0 && (
                            <span className="ml-auto inline-flex min-w-4 h-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white" title={`${link.badge} waiting for your approval`}>
                              {link.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          )}
          <div role="separator" className="mx-3 my-1 h-px bg-border" />
          {/* ── Admin Section ── */}
          {hasAdmin && (
            <div className="mb-1">
              {/* Admin toggle button */}
              <button
                type="button"
                onClick={() => toggleGroup(setAdminOpen)}
                title={collapsed ? 'Administration' : undefined}
                className={topRow(adminOpen && onAdminRoute)}
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck
                    size={18}
                    strokeWidth={adminOpen && onAdminRoute ? 2.2 : 1.8}
                    className={rowIcon(adminOpen && onAdminRoute, 'text-info')}
                  />
                  <span className={label}>Administration</span>
                </div>
                <ChevronRight size={14} className={`transition-transform duration-200 ${collapsed ? 'hidden' : ''} ${adminOpen ? 'rotate-90' : ''}`} />
              </button>

              {/* Dropdown items */}
              {adminOpen && !collapsed && (
                <div className={SUB_LIST}>
                  <NavLink
                    to="/numbering-series"
                    className={({ isActive }) => subRow(isActive)}
                  >
                    {({ isActive }) => (
                      <>
                        <Hash
                          size={15}
                          strokeWidth={isActive ? 2.2 : 1.8}
                          className="shrink-0"
                        />
                        Numbering Series
                      </>
                    )}
                  </NavLink>

                  <NavLink
                    to="/roles"
                    className={({ isActive }) => subRow(isActive)}
                  >
                    {({ isActive }) => (
                      <>
                        <Users
                          size={15}
                          strokeWidth={isActive ? 2.2 : 1.8}
                          className="shrink-0"
                        />
                        Roles
                      </>
                    )}
                  </NavLink>

                </div>
              )}
            </div>
          )}

          {/* Secondary links (Settings / Support): part of the menu itself, like any other row */}
          <div className="grid gap-1 mt-0.5">
            {filteredSecondaryLinks.map((item) => (
              <NavLink
                key={item.title}
                to={item.href}
                title={item.title}
                className={({ isActive }) => `${topRow(isActive)} !justify-start gap-2`}
              >
                {({ isActive }) => (
                  <>
                    <item.icon size={16} strokeWidth={isActive ? 2.2 : 1.8} className={rowIcon(isActive, TONES[item.href])} />
                    <span className={label}>{item.title}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>

        </nav>

        <div className="mt-auto pt-2 space-y-1 shrink-0 border-t border-border">
          <Popover open={accountOpen} onOpenChange={setAccountOpen}>
            <PopoverTrigger asChild>
          <button type="button" aria-label="Account menu" className={`mt-1 flex w-full items-center gap-2.5 rounded-2xl text-left outline-none transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:bg-secondary ${collapsed ? 'justify-center py-1' : 'p-2 border border-border bg-muted/40'}`} title={`${userDisplayName} · ${clockLabel}`}>
            <span className="relative shrink-0">
            <Avatar
              src={resolveHrmsMediaUrl(employee?.profile_picture || user?.profile_picture)}
              name={userDisplayName}
              className="w-10 h-10 rounded-full bg-primary-soft text-primary text-[11px] shrink-0"
            />
              <span aria-hidden className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-card bg-success" />
            </span>
            <div className={collapsed ? 'sr-only' : 'block flex-1 min-w-0'}>
              <span className="block text-[13.5px] font-semibold text-foreground truncate leading-tight">{userDisplayName}</span>
              <span className="flex items-center gap-1.5 text-[11px] leading-tight text-slate-500 font-medium min-w-0">
                <span className="truncate rounded-md bg-primary-soft px-1.5 py-0.5 text-[11px] font-semibold text-primary">{getUserRole()}</span>
                <span className="text-slate-300">·</span>
                <span className="shrink-0 text-slate-400">{clockLabel.split(' • ')[0]}</span>
              </span>
            </div>
            {!collapsed && <ChevronsUpDown size={16} className="shrink-0 text-muted-foreground" />}
          </button>
            </PopoverTrigger>
            <PopoverContent side="top" align="start" className="w-56 p-1.5">
              <button type="button" className={menuRow} onClick={() => { setAccountOpen(false); navigate('/settings'); }}><Settings size={16} /> Settings</button>
              <button type="button" className={menuRow} onClick={() => { setAccountOpen(false); navigate('/support'); }}><LifeBuoy size={16} /> Support &amp; Tickets</button>
              <div className="my-1 border-t" />
              <button type="button" className={`${menuRow} text-bf-destructive`} onClick={async () => { setAccountOpen(false); await dispatch(logout()); navigate('/login'); }}><LogOut size={16} /> Logout</button>
            </PopoverContent>
          </Popover>
          <p className={`text-center text-[11px] text-muted-foreground ${collapsed ? 'hidden' : ''}`}>
            Powered by <span className="font-semibold text-foreground/70">BeForth</span>
          </p>
        </div>
      </div>

      <VersionsModal
        isOpen={showChangelog}
        onClose={closeChangelog}
      />
    </aside>
  );
};

const SidebarItem: React.FC<{ item: NavItem; collapsed: boolean }> = ({ item, collapsed }) => {
  return (
    <NavLink
      to={item.href}
      end={item.href === '/database' ? false : undefined}
      title={collapsed ? item.title : undefined}
      className={({ isActive }) => topRow(isActive)}
    >
      {({ isActive }) => (
        <>
          <div className="flex items-center gap-3">
            <item.icon
              size={18}
              strokeWidth={isActive ? 2.2 : 1.8}
              className={rowIcon(isActive, TONES[item.href])}
            />
            <span className={collapsed ? 'sr-only' : 'truncate'}>{item.title}</span>
          </div>
          {item.badge && !collapsed && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${isActive ? 'bg-white text-primary' : 'bg-secondary text-muted-foreground'}`}>
              {item.badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
};

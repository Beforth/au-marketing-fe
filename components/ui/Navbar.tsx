
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CommandDialog, CommandInput } from '../befui/command';
import { GlobalSearchResults } from './GlobalSearchResults';
import { Search, Bell, Settings, Command, ShoppingBag, ShieldAlert, Package, MessageSquare, User, ArrowRight, LayoutDashboard, FileText, PieChart, CreditCard, X, LogOut, UserCircle, Users, Globe, Quote, Building2, Database, Ticket, SquarePlus, ClipboardCheck, UserPlus, PanelLeft } from 'lucide-react';
import { useApp } from '../../App';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout, selectUserDisplayName, selectEmployee, selectUser, selectHasPermission, selectPermissions } from '../../store/slices/authSlice';
import { getDSRPermissions } from '../../lib/dsr-helpers';
import { resolveHrmsMediaUrl } from '../../lib/hrms-rbac';
import { Tooltip } from '../../UI/Tooltip';
import { PresencePanel } from './PresencePanel';
import { Popover, PopoverContent, PopoverTrigger } from '../befui/popover';
import { Button } from '../befui/button';
import { Badge } from '../befui/badge';
import { Avatar } from './Avatar';

export const Navbar: React.FC<{ onToggleMenu?: () => void }> = ({ onToggleMenu }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const {
    globalSearch,
    setGlobalSearch,
    unreadCount,
    notifications,
    markAsRead,
    markAllAsRead
  } = useApp();
  const userDisplayName = useAppSelector(selectUserDisplayName);
  const employee = useAppSelector(selectEmployee);
  const currentUser = useAppSelector(selectUser);

  const [searchOpen, setSearchOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const permissionCodes = useAppSelector(selectPermissions);
  // HRMS Daily Service Report / Expense "+" menu (docs/DSR_MODULE_INTEGRATION.md)
  const hrmsDsrPerms = useMemo(
    () => getDSRPermissions(permissionCodes, !!currentUser?.is_superuser),
    [permissionCodes, currentUser]
  );
  const addMenuItems = [
    { key: 'dsr', label: 'Add DSR', icon: ClipboardCheck, to: '/daily-service-reports/new', show: hrmsDsrPerms.canCreateIndoor || hrmsDsrPerms.canCreateOutdoor },
    { key: 'assign', label: 'Assign DSR Task', icon: UserPlus, to: '/daily-service-reports/new?tab=assign', show: hrmsDsrPerms.canAssign },
    { key: 'expense', label: 'Add Expense Report', icon: FileText, to: '/daily-service-reports/new?tab=expense', show: hrmsDsrPerms.canCreateExpense },
  ].filter(i => i.show);
  const [showPresence, setShowPresence] = useState(false);


  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'order': return <ShoppingBag size={14} className="text-blue-500" />;
      case 'system': return <ShieldAlert size={14} className="text-amber-500" />;
      case 'inventory': return <Package size={14} className="text-rose-500" />;
      case 'customer': return <MessageSquare size={14} className="text-emerald-500" />;
      case 'follow_up': return <MessageSquare size={14} className="text-blue-500" />;
      case 'new_inquiry': return <MessageSquare size={14} className="text-emerald-500" />;
      default: return <Bell size={14} className="text-slate-400" />;
    }
  };

  const handleNotificationClick = (notif: { id: string | number; link?: string; lead_id?: number | null }) => {
    markAsRead(notif.id);
    const url = notif.link || (notif.lead_id != null ? `/leads/${notif.lead_id}/edit` : undefined);
    if (url) {
      navigate(url);
      setShowNotifications(false);
    }
  };

  // Permission checks (Domains tab uses rbac.view_domain_tab)
  const hasViewDomainTab = useAppSelector(selectHasPermission('rbac.view_domain_tab'));
  const hasViewDomain = useAppSelector(selectHasPermission('marketing.view_domain'));
  const hasViewContact = useAppSelector(selectHasPermission('marketing.view_contact'));
  const hasViewLead = useAppSelector(selectHasPermission('marketing.view_lead'));
  const hasViewWorkOrder = useAppSelector(selectHasPermission('marketing.view_work_order'));
  const hasViewCampaign = useAppSelector(selectHasPermission('marketing.view_campaign'));
  const hasViewCustomer = useAppSelector(selectHasPermission('marketing.view_customer'));
  const hasViewOrganization = useAppSelector(selectHasPermission('marketing.view_organization'));
  const hasViewReport = useAppSelector(selectHasPermission('marketing.view_report'));
  const hasAdmin = useAppSelector(selectHasPermission('marketing.admin'));
  const canViewPresence = useAppSelector(selectHasPermission('presence.view_users'));

  // Order: Dashboard > Domains > Leads > Quotations > Orders > Organizations > Customers > Contacts > Reports, then rest
  const SEARCHABLE_ITEMS = useMemo(() => {
    const items = [
      { id: 'nav-1', category: 'Pages', title: 'Dashboard', icon: LayoutDashboard, href: '/', permission: undefined },
      { id: 'nav-2', category: 'Pages', title: 'Domains', icon: Globe, href: '/domains', permission: 'marketing.view_domain' },
      { id: 'nav-3', category: 'Pages', title: 'Leads', icon: Users, href: '/leads', permission: 'marketing.view_lead' },
      { id: 'nav-4', category: 'Pages', title: 'Quotations', icon: Quote, href: '/quotations', permission: 'marketing.view_lead' },
      { id: 'nav-5', category: 'Pages', title: 'Orders', icon: Package, href: '/orders', permission: 'marketing.view_work_order' },
      { id: 'nav-6', category: 'Pages', title: 'Database', icon: Database, href: '/database', permission: 'marketing.view_database' },
      { id: 'nav-schema', category: 'Pages', title: 'Schema / ER diagram', icon: Database, href: '/schema', permission: 'marketing.view_lead' },
      { id: 'nav-9', category: 'Pages', title: 'MIS', icon: PieChart, href: '/reports', permission: 'marketing.view_report' },
      { id: 'nav-10', category: 'Pages', title: 'Employees', icon: Users, href: '/employees', permission: 'marketing.view_domain' },
    ];

    return items.filter(item => {
      if (!item.permission) return true;
      switch (item.permission) {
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
        case 'marketing.admin': return hasAdmin;
        default: return true;
      }
    });
  }, [hasViewDomainTab, hasViewDomain, hasViewContact, hasViewLead, hasViewWorkOrder, hasViewCampaign, hasViewCustomer, hasViewOrganization, hasViewReport, hasAdmin]);

  const searchResults = useMemo(() => {
    const term = globalSearch.trim().toLowerCase();
    if (!term) return [];
    return SEARCHABLE_ITEMS.filter(item =>
      item.title.toLowerCase().includes(term) ||
      item.category.toLowerCase().includes(term)
    );
  }, [globalSearch, SEARCHABLE_ITEMS]);

  return (
    <>
      <header className="min-h-14 max-sm:flex-wrap max-sm:py-2 sticky top-0 bg-paper/85 backdrop-blur-md z-40 lg:ml-[var(--side)] px-[var(--ui-padding)] flex items-center justify-between gap-3">
      {onToggleMenu && (
        <button type="button" onClick={onToggleMenu} aria-label="Toggle sidebar" className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground">
          <PanelLeft size={16} />
        </button>
      )}
      <div className="flex-1 max-w-lg min-w-0 max-sm:order-last max-sm:basis-full">
        <button type="button" onClick={() => setSearchOpen(true)} aria-label="Search" className="flex h-9 w-full items-center gap-2 rounded-bf-md border border-bf-input bg-bf-background px-3 text-sm text-bf-muted-foreground outline-none transition-colors hover:border-bf-muted-foreground/40 focus-visible:ring-3 focus-visible:ring-bf-ring/15">
          <Search size={16} className="shrink-0" />
          <span className="min-w-0 flex-1 truncate text-left">Search leads, contacts, orders, pages…</span>
          <kbd className="shrink-0 rounded-bf-sm border bg-bf-muted px-1.5 font-mono text-[11px] font-semibold">⌘K</kbd>
        </button>
        <CommandDialog open={searchOpen} onOpenChange={(o) => { setSearchOpen(o); if (!o) setGlobalSearch(''); }} label="Search" shouldFilter={false}>
          <CommandInput placeholder="Search leads, contacts, orders, pages…" value={globalSearch} onValueChange={setGlobalSearch} />
          <GlobalSearchResults
            query={globalSearch}
            pages={globalSearch.trim() ? searchResults : SEARCHABLE_ITEMS}
            onPick={(href) => { navigate(href); setGlobalSearch(''); setSearchOpen(false); }}
          />
        </CommandDialog>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 max-sm:ml-auto">
        {addMenuItems.length > 0 && (
          <Popover open={showAddMenu} onOpenChange={setShowAddMenu}>
            <Tooltip content="Add Task">
              <PopoverTrigger asChild>
                <Button variant={showAddMenu ? 'primary' : 'secondary'} size="icon" aria-label="Add Task">
                  <SquarePlus size={18} strokeWidth={2} />
                </Button>
              </PopoverTrigger>
            </Tooltip>
            <PopoverContent align="end" className="w-64 p-1.5">
              {addMenuItems.map(item => (
                <button
                  key={item.key}
                  onClick={() => { setShowAddMenu(false); navigate(item.to); }}
                  className="flex w-full items-center gap-3 rounded-bf-md px-2.5 py-2 text-left text-sm font-medium transition-colors hover:bg-bf-secondary focus-visible:bg-bf-secondary focus-visible:outline-none"
                >
                  <item.icon size={16} strokeWidth={1.75} className="text-bf-muted-foreground" />
                  {item.label}
                </button>
              ))}
              <div className="mt-1.5 border-t pt-1.5">
                <Button variant="ghost" size="sm" className="w-full" onClick={() => { setShowAddMenu(false); navigate('/daily-service-reports'); }}>
                  View my reports <ArrowRight size={14} />
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        )}
        <Popover open={showNotifications} onOpenChange={setShowNotifications}>
          <PopoverTrigger asChild>
            <Button variant={showNotifications ? 'primary' : 'soft'} size={unreadCount > 0 ? 'md' : 'icon'} aria-label="Notifications">
              <Bell size={16} strokeWidth={2} />
              {unreadCount > 0 && <span className="text-sm font-semibold tabular-nums">{unreadCount}</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 overflow-hidden p-0">
            <div className="flex items-center justify-between gap-2 border-b px-4 py-2.5">
              <span className="flex items-center gap-2 text-sm font-semibold">
                Notifications
                {unreadCount > 0 && <Badge variant="primary">{unreadCount}</Badge>}
              </span>
              <Button variant="ghost" size="xs" onClick={markAllAsRead}>Clear all</Button>
            </div>
            <div className="max-h-80 overflow-y-auto p-1.5">
              {notifications.length > 0 ? (
                notifications.map((notif) => (
                  <button
                    type="button"
                    key={String(notif.id)}
                    onClick={() => handleNotificationClick(notif)}
                    className="flex w-full items-start gap-3 rounded-bf-md px-2.5 py-2 text-left transition-colors hover:bg-bf-secondary focus-visible:bg-bf-secondary focus-visible:outline-none"
                  >
                    <span className="mt-0.5 shrink-0">{getNotificationIcon(notif.type)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className={`truncate text-[13px] ${notif.read ? 'text-bf-muted-foreground' : 'font-semibold'}`}>{notif.title}</span>
                        {!notif.read && <span className="size-1.5 shrink-0 rounded-full bg-bf-primary" />}
                      </span>
                      <span className="mt-0.5 line-clamp-2 text-xs text-bf-muted-foreground">{notif.message}</span>
                    </span>
                  </button>
                ))
              ) : (
                <p className="py-8 text-center text-sm text-bf-muted-foreground">No updates found</p>
              )}
            </div>
            <div className="border-t p-1.5">
              <Button variant="ghost" size="sm" className="w-full" onClick={() => { navigate('/reports'); setShowNotifications(false); }}>
                Full Activity Log <ArrowRight size={14} />
              </Button>
            </div>
          </PopoverContent>
        </Popover>
        {canViewPresence && (
          <Tooltip content="Who's online">
            <button
              onClick={() => setShowPresence(!showPresence)}
              className={`relative p-2 transition-colors rounded-lg ${
                showPresence ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
              }`}
              title="Who's online"
            >
              <Users size={20} strokeWidth={1.5} />
              <span className="absolute bottom-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
            </button>
          </Tooltip>
        )}
        <Tooltip content="Support & Tickets">
          <button onClick={() => navigate('/support')} className="p-2 text-slate-400 hover:text-blue-600 transition-colors rounded-lg hover:bg-blue-50">
            <Ticket size={20} strokeWidth={1.5} />
          </button>
        </Tooltip>
        <button onClick={() => navigate('/settings')} className="p-2 text-slate-400 hover:text-slate-900 transition-colors rounded-lg hover:bg-slate-100">
          <Settings size={20} strokeWidth={1.5} />
        </button>
        <div className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-slate-50 transition-colors">
          <div className="flex items-center gap-2">
            <Avatar
              src={resolveHrmsMediaUrl(employee?.profile_picture || currentUser?.profile_picture)}
              name={userDisplayName}
              className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs border-2 border-white shadow-xs"
            />
            <div className="hidden md:block text-right">
              <p className="text-xs font-semibold text-slate-900">{userDisplayName}</p>
              {employee?.designation && (
                <p className="text-[10px] text-slate-500">{employee.designation}</p>
              )}
            </div>
          </div>
          <button
            onClick={async () => {
              await dispatch(logout());
              navigate('/login');
            }}
            className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors rounded-lg hover:bg-rose-50"
            title="Logout"
          >
            <LogOut size={16} strokeWidth={2} />
          </button>
        </div>
      </div>
    </header>
      {canViewPresence && (
        <PresencePanel open={showPresence} onClose={() => setShowPresence(false)} />
      )}
    </>
  );
};

export default Navbar;

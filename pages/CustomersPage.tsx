/**
 * Customers list – tabular view, fetches from marketing API.
 */
import React, { useState, useEffect } from 'react';
import { useRestorableState, useScrollMemory } from '../hooks/useListMemory';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { PageLayout } from '../components/layout/PageLayout';
import { NavLink } from 'react-router-dom';
import { Users, UserCircle, Search, UserPlus, Building2, Edit, Trash2, User, Mail, Filter, X, IdCard } from 'lucide-react';
import { cn } from '../lib/utils';
import { Tooltip } from '../UI/Tooltip';
import { SearchInput } from '../components/ui/SearchInput';
import { DataTable } from '../components/ui/DataTable';
import { DetailDrawer } from '../components/ui/DetailDrawer';
import { Pagination } from '../components/ui/Pagination';
import { marketingAPI, Customer, DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS, customerPrimaryContactName } from '../lib/marketing-api';

export const CustomersPage: React.FC = () => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Customer | null>(null);
  const { showToast } = useApp();
  const canView = useAppSelector(selectHasPermission('marketing.view_customer'));
  const canCreate = useAppSelector(selectHasPermission('marketing.create_customer'));
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_customer'));
  const location = useLocation();

  // Arriving with ?open=ID (e.g. from the Organizations drawer) opens that record's drawer
  useEffect(() => {
    const id = Number(new URLSearchParams(location.search).get('open'));
    if (id) marketingAPI.getCustomer(id).then(setSelected).catch(() => {});
  }, [location.search]);
  const underDatabase = location.pathname.startsWith('/database');

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useRestorableState('customers:page', 1);
  const [pageSize, setPageSize] = useRestorableState('customers:pageSize', DEFAULT_PAGE_SIZE);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  useScrollMemory('customers', !isLoading);
  const [searchTerm, setSearchTerm] = useRestorableState('customers:searchTerm', '');

  useEffect(() => {
    if (!canView) {
      showToast('You do not have permission to view customers', 'error');
      return;
    }
    loadCustomers();
  }, [canView, page, pageSize]);

  const loadCustomers = async () => {
    setIsLoading(true);
    try {
      const res = await marketingAPI.getCustomers({ page, page_size: pageSize, is_active: undefined });
      setCustomers(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (error: any) {
      showToast(error.message || 'Failed to load customers', 'error');
      setCustomers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  const filteredCustomers = React.useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return customers;
    return customers.filter(
      (c) =>
        (c.company_name && c.company_name.toLowerCase().includes(term)) ||
        (customerPrimaryContactName(c) && customerPrimaryContactName(c).toLowerCase().includes(term)) ||
        (c.primary_contact_contact?.contact_email && c.primary_contact_contact.contact_email.toLowerCase().includes(term))
    );
  }, [customers, searchTerm]);

  const actions = canCreate ? (
    <Button
      size="sm"
      onClick={() => navigate('/customers/new')}
      leftIcon={<UserPlus size={14} strokeWidth={3} />}
    >
      New Client Account
    </Button>
  ) : null;

  const breadcrumbs = underDatabase
    ? [{ label: 'Database', href: '/database' }, { label: 'Customers', href: '/database/customers' }]
    : [{ label: 'Customers', href: '/customers' }];
  if (!canView) {
    return (
      <PageLayout title="Customer Registry" description="Manage enterprise-level client relationships." breadcrumbs={breadcrumbs}>
        <Card>
          <p className="text-slate-600">You do not have permission to view customers.</p>
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="Customer Registry"
      description="Manage enterprise-level client relationships."
      actions={actions}
      breadcrumbs={breadcrumbs}
    >
      {/* Consolidated Command Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs px-5 py-2 min-h-14 mb-4 flex flex-wrap items-center gap-y-2">
        <div className="flex items-center justify-between gap-6 w-full h-full flex-wrap lg:flex-nowrap">
          {/* Internal Navigation group */}
          <div className="flex items-center h-full">
            <nav className="flex gap-6 h-full">
              {[
                { path: '/database/organizations', label: 'Organizations', icon: Building2, permission: 'marketing.view_organization' },
                { path: '/database/customers', label: 'Customers', icon: Users, permission: 'marketing.view_customer' },
                { path: '/database/contacts', label: 'Contacts', icon: UserCircle, permission: 'marketing.view_contact' },
                { path: '/database/visiting-card-contacts', label: 'Visiting Cards', icon: IdCard, permission: 'marketing.view_visiting_card_contact' },
              ].map((tab) => (
                <NavLink
                  key={tab.path}
                  to={tab.path}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2 h-full px-1 text-sm font-bold transition-all border-b-2 -mb-[1px] relative z-10',
                      isActive
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-slate-400 hover:text-slate-600'
                    )
                  }
                >
                  <tab.icon size={14} strokeWidth={2.5} />
                  <span className="uppercase tracking-widest text-[11px] whitespace-nowrap">{tab.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Centered Vertical Divider */}
          <div className="hidden lg:block w-[1px] h-5 bg-slate-200" />

          {/* Action group: search */}
          <div className="flex flex-1 items-center gap-3">
            <SearchInput
              placeholder="Filter by company, contact, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClear={() => setSearchTerm('')}
              containerClassName="max-w-md min-w-56 flex-1 shadow-none"
            />
          </div>
        </div>
      </div>

      <Card noPadding contentClassName="py-0" className="overflow-hidden">
        {isLoading ? (
          <div className="py-24 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            <p className="mt-4 text-slate-600">Loading customers...</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="py-24 text-center">
            <Building2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-900 font-semibold">No customers found</p>
            <p className="text-slate-500 text-sm mt-2">Create a customer or adjust your filters.</p>
            {canCreate && (
              <Button className="mt-4" size="sm" onClick={() => navigate('/customers/new')} leftIcon={<UserPlus size={14} />}>
                New Client Account
              </Button>
            )}
          </div>
        ) : (
          <>
            <DataTable<Customer>
              bordered={false}
              data={filteredCustomers}
              rowKey={(c) => c.id}
              onRowClick={setSelected}
              dense={true}
              showVerticalLines={true}
              columns={[
                {
                  key: 'company_name',
                  label: 'Company',
                  render: (c) => (
                    <div>
                      <div className="font-medium text-slate-900">{c.company_name}</div>
                      {(c.organization?.industry || c.organization?.website) && (
                        <div className="text-xs text-slate-500 mt-0.5">{[c.organization?.industry, c.organization?.website].filter(Boolean).join(' · ')}</div>
                      )}
                    </div>
                  ),
                },
                {
                  key: 'primary_contact',
                  label: 'Contact',
                  render: (c) => (
                    <div>
                      <div className="text-sm text-slate-900">{customerPrimaryContactName(c) || '—'}</div>
                      {c.primary_contact_contact?.contact_job_title && <div className="text-xs text-slate-500">{c.primary_contact_contact.contact_job_title}</div>}
                    </div>
                  ),
                },
                {
                  key: 'primary_contact_email',
                  label: 'Email',
                  render: (c) =>
                    c.primary_contact_contact?.contact_email ? (
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Mail size={14} className="text-slate-400" />
                        {c.primary_contact_contact.contact_email}
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    ),
                },
                {
                  key: 'domain',
                  label: 'Domain',
                  render: (c) => (c.domain ? <Badge variant="outline">{c.domain.name}</Badge> : <span className="text-slate-400">—</span>),
                },
                {
                  key: 'is_active',
                  label: 'Status',
                  render: (c) =>
                    c.is_active ? (
                      <Badge variant="success">Active</Badge>
                    ) : (
                      <Badge variant="outline">Inactive</Badge>
                    ),
                },
                {
                  key: 'converted_from_contact_id',
                  label: 'From contact',
                  render: (c) =>
                    c.converted_from_contact_id ? (
                      <div className="flex items-center gap-2">
                        <User size={12} className="text-blue-500" />
                        <Button
                          type="button"
                          variant="link"
                          size="xxs"
                          className="text-blue-600 p-0 h-auto min-w-0 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/contacts/${c.converted_from_contact_id}/edit`);
                          }}
                        >
                          View contact
                        </Button>
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    ),
                },
                {
                  key: 'actions',
                  label: '',
                  sortable: false,
                  align: 'right',
                  render: (c) =>
                    canEdit ? (
                      <div className="flex items-center justify-end gap-1">
                        <Tooltip content="Edit Customer">
                          <Button
                            variant="ghost"
                            size="xs"
                            className="w-8 h-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-transparent transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/customers/${c.id}/edit`);
                            }}
                          >
                            <Edit size={16} />
                          </Button>
                        </Tooltip>
                      </div>
                    ) : null,
                },
              ]}
            />
            <div className="border-t border-slate-200 px-4 py-3">
              <Pagination
                page={page}
                pageSize={pageSize}
                total={total}
                totalPages={totalPages}
                onPageChange={setPage}
                onPageSizeChange={handlePageSizeChange}
                pageSizeOptions={PAGE_SIZE_OPTIONS}
              />
            </div>
          </>
        )}
      </Card>
    <DetailDrawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.company_name || ''}
        subtitle={selected?.series}
        status={selected ? { label: selected.is_active ? 'Active' : 'Inactive', tone: selected.is_active ? 'green' : 'slate' } : undefined}
        onEdit={canEdit && selected ? () => navigate(`/customers/${selected.id}/edit`) : undefined}
        fields={selected ? [
          { label: 'Primary contact', section: 'Primary contact', value: selected.primary_contact_contact?.contact_person_name },
          { label: 'Contact email', section: 'Primary contact', href: selected.primary_contact_contact?.contact_email ? `mailto:${selected.primary_contact_contact.contact_email}` : undefined, value: selected.primary_contact_contact?.contact_email },
          { label: 'Contact phone', section: 'Primary contact', href: selected.primary_contact_contact?.contact_phone ? `tel:${selected.primary_contact_contact.contact_phone}` : undefined, value: selected.primary_contact_contact?.contact_phone },
          { label: 'Organization', section: 'Company', value: selected.organization?.name },
          { label: 'Plant', section: 'Company', value: selected.plant_name },
          { label: 'Address', section: 'Company', value: [selected.address_line1, selected.address_line2, selected.city, selected.state, selected.postal_code, selected.country].filter(Boolean).join(', ') },
          { label: 'Tax ID', section: 'Company', value: selected.tax_id },
          { label: 'Domain', section: 'Scope', value: selected.domain?.name },
          { label: 'Region', section: 'Scope', value: selected.region?.name },
          { label: 'Account manager', section: 'Ownership', value: selected.account_manager_username },
          { label: 'Customer since', section: 'Ownership', value: selected.customer_since },
          { label: 'Created by', section: 'Ownership', value: selected.created_by_username },
          { label: 'Notes', section: 'Notes', value: selected.notes },
        ] : []}
      />
    </PageLayout>
  );
};

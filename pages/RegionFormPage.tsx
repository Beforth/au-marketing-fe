/**
 * Region Form Page
 * Create or edit a region (under a domain)
 */
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, AsyncSelect, Select } from '../components/befui/adapters';
import { FormFooter, FormSection, SwitchRow, textareaClass } from '../components/domains/FormParts';
import { Select as RoleSelect, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/befui/select';
import { RoleChange } from '../components/domains/RoleChange';
import { PageLayout } from '../components/layout/PageLayout';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { marketingAPI, Region, AssignmentWithEmployee } from '../lib/marketing-api';
import { ArrowLeft, Trash2, UserPlus, User } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { Tooltip } from '../UI/Tooltip';
import CountryList from 'country-list-with-dial-code-and-flag';

type RegionAssignmentRole = 'head' | 'employee' | 'supervisor' | 'coordinator';

const ROLE_OPTIONS: { value: RegionAssignmentRole; label: string }[] = [
  { value: 'employee', label: 'Employee' },
  { value: 'supervisor', label: 'Supervisor' },
  { value: 'coordinator', label: 'Coordinator' },
  { value: 'head', label: 'Head' },
];

const countryOptions = CountryList.getAll({ withSecondary: false })
  .map((c) => ({
    value: c.code,
    label: `${c.flag} ${c.name} (${c.code})`,
    name: c.name
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const RegionFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { domainId, regionId } = useParams<{ domainId: string; regionId?: string }>();
  const { showToast } = useApp();
  const isEdit = Boolean(regionId);

  const canCreate = useAppSelector(selectHasPermission('marketing.create_region'));
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_region'));

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [domainName, setDomainName] = useState<string>('');
  const [isExport, setIsExport] = useState<boolean>(false);
  const [existingRegions, setExistingRegions] = useState<Region[]>([]);
  const [formData, setFormData] = useState<Partial<Region>>({
    name: '',
    code: '',
    description: '',
    is_active: true,
  });

  const headUsernameMapRef = useRef<Map<number, string>>(new Map());
  const coordinatorUsernameMapRef = useRef<Map<number, string>>(new Map());
  const coordinatorEmailMapRef = useRef<Map<number, string>>(new Map());

  const [assignments, setAssignments] = useState<AssignmentWithEmployee[]>([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(false);
  const [removeAssignmentId, setRemoveAssignmentId] = useState<number | null>(null);
  const [removeSubmitting, setRemoveSubmitting] = useState(false);
  const [roleChange, setRoleChange] = useState<{ assignment: AssignmentWithEmployee; role: RegionAssignmentRole } | null>(null);
  const [newEmployeeId, setNewEmployeeId] = useState<number | undefined>(undefined);
  const [newEmployeeRole, setNewEmployeeRole] = useState<RegionAssignmentRole>('coordinator');
  const [addAssignmentSubmitting, setAddAssignmentSubmitting] = useState(false);
  const newEmployeeUsernameMapRef = useRef<Map<number, string>>(new Map());
  const newEmployeeEmailMapRef = useRef<Map<number, string>>(new Map());

  const domainIdNum = domainId ? parseInt(domainId, 10) : 0;

  useEffect(() => {
    if (!domainIdNum) {
      showToast('Invalid domain', 'error');
      navigate('/domains');
      return;
    }
    if (isEdit) {
      if (!canEdit) {
        showToast('You do not have permission to edit regions', 'error');
        navigate('/domains');
        return;
      }
      loadRegion();
    } else {
      if (!canCreate) {
        showToast('You do not have permission to create regions', 'error');
        navigate('/domains');
        return;
      }
      loadDomainName();
    }
  }, [domainId, domainIdNum, regionId, isEdit, canCreate, canEdit]);

  const loadDomainName = async () => {
    if (!domainIdNum) return;
    try {
      const domain = await marketingAPI.getDomain(domainIdNum);
      setDomainName(domain.name);
      const isExp = Boolean(domain.is_export);
      setIsExport(isExp);
      if (isExp) {
        const res = await marketingAPI.getRegions({ domain_id: domainIdNum, is_active: true, page: 1, page_size: 100 });
        setExistingRegions(res.items);
      }
    } catch {
      setDomainName('Domain');
    }
  };

  const loadRegion = async () => {
    if (!regionId) return;
    setIsLoading(true);
    try {
      const region = await marketingAPI.getRegion(parseInt(regionId, 10));
      if (region.domain_id !== domainIdNum) {
        showToast('Region does not belong to this domain', 'error');
        navigate('/domains');
        return;
      }
      if (region.head_employee_id) {
        headUsernameMapRef.current.set(region.head_employee_id, region.head_username || '');
      }
      if (region.coordinator_employee_id) {
        coordinatorUsernameMapRef.current.set(region.coordinator_employee_id, region.coordinator_username || '');
        if (region.coordinator_email) coordinatorEmailMapRef.current.set(region.coordinator_employee_id, region.coordinator_email);
      }
      setFormData({
        name: region.name,
        code: region.code,
        description: region.description || '',
        is_active: region.is_active,
        head_employee_id: region.head_employee_id,
        head_username: region.head_username,
        coordinator_employee_id: region.coordinator_employee_id,
        coordinator_username: region.coordinator_username,
        coordinator_email: region.coordinator_email,
      });
      const dName = region.domain?.name || 'Domain';
      setDomainName(dName);
      const isExp = region.domain ? Boolean(region.domain.is_export) : false;
      setIsExport(isExp);
      if (isExp) {
        const res = await marketingAPI.getRegions({ domain_id: domainIdNum, is_active: true, page: 1, page_size: 100 });
        setExistingRegions(res.items);
      }
      await loadAssignments(region.id);
    } catch (error: any) {
      showToast(error.message || 'Failed to load region', 'error');
      navigate('/domains');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAssignments = async (rid: number) => {
    setAssignmentsLoading(true);
    try {
      const all = await marketingAPI.getAllAssignments();
      setAssignments((all || []).filter((a) => a.region_id === rid && a.is_active !== false));
    } catch (error: any) {
      showToast(error.message || 'Failed to load region employees', 'error');
    } finally {
      setAssignmentsLoading(false);
    }
  };

  const handleAddAssignment = async () => {
    if (!newEmployeeId || !regionId) return;
    setAddAssignmentSubmitting(true);
    try {
      await marketingAPI.assignEmployeeToRegion({
        employee_id: newEmployeeId,
        region_id: parseInt(regionId, 10),
        role: newEmployeeRole,
        employee_name: newEmployeeUsernameMapRef.current.get(newEmployeeId) || undefined,
        employee_email: newEmployeeEmailMapRef.current.get(newEmployeeId) || undefined,
      });
      showToast('Employee added to region', 'success');
      setNewEmployeeId(undefined);
      await loadAssignments(parseInt(regionId, 10));
    } catch (error: any) {
      showToast(error.message || 'Failed to add employee', 'error');
    } finally {
      setAddAssignmentSubmitting(false);
    }
  };

  const handleChangeAssignmentRole = async (assignmentId: number, newRole: RegionAssignmentRole) => {
    if (!regionId) return;
    try {
      await marketingAPI.updateEmployeeAssignment(assignmentId, { role: newRole });
      showToast('Role updated', 'success');
      await loadAssignments(parseInt(regionId, 10));
    } catch (error: any) {
      showToast(error.message || 'Failed to update role', 'error');
    }
  };

  const handleConfirmRemoveAssignment = async () => {
    if (removeAssignmentId == null || !regionId) return;
    setRemoveSubmitting(true);
    try {
      await marketingAPI.removeEmployeeFromRegion(removeAssignmentId);
      showToast('Removed from region', 'success');
      setRemoveAssignmentId(null);
      await loadAssignments(parseInt(regionId, 10));
    } catch (error: any) {
      showToast(error.message || 'Failed to remove', 'error');
    } finally {
      setRemoveSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.code) {
      showToast('Name and code are required', 'error');
      return;
    }

    if (!isEdit && isExport) {
      const alreadyExists = existingRegions.some(r => r.code.toUpperCase() === formData.code?.toUpperCase());
      if (alreadyExists) {
        showToast('Region for this country already exists in this domain', 'error');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (isEdit && regionId) {
        await marketingAPI.updateRegion(parseInt(regionId, 10), formData);
        showToast('Region updated successfully', 'success');
      } else {
        await marketingAPI.createRegion({
          ...formData,
          domain_id: domainIdNum,
        });
        showToast('Region created successfully', 'success');
      }
      navigate('/domains');
    } catch (error: any) {
      showToast(error.message || `Failed to ${isEdit ? 'update' : 'create'} region`, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const breadcrumbs = [
    { label: 'Domains', href: '/domains' },
    { label: domainName || 'Domain' },
    { label: isEdit ? 'Edit Region' : 'Create Region' },
  ];

  if (isEdit && isLoading) {
    return (
      <PageLayout title={isEdit ? 'Edit Region' : 'Create Region'} breadcrumbs={breadcrumbs}>
        <Card>
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            <p className="mt-4 text-slate-600">Loading region...</p>
          </div>
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={isEdit ? 'Edit Region' : 'Create Region'}
      breadcrumbs={breadcrumbs}
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/domains')}
          leftIcon={<ArrowLeft size={14} />}
        >
          Back
        </Button>
      }
    >
      
        <form onSubmit={handleSubmit} className="w-full space-y-3">
<FormSection title="Region details" step={0}>
          {!isEdit && domainName && (
            <p className="text-sm text-slate-600">
              Creating region under domain: <strong>{domainName}</strong>
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
<div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Name <span className="text-red-500">*</span>
            </label>
            {!isEdit && isExport ? (
              <Select
                placeholder="Search and select country..."
                options={countryOptions}
                value={formData.code}
                onChange={(val) => {
                  if (!val) {
                    setFormData(prev => ({ ...prev, name: '', code: '' }));
                    return;
                  }
                  const selectedOpt = countryOptions.find(opt => opt.value === val);
                  if (selectedOpt) {
                    setFormData(prev => ({
                      ...prev,
                      name: selectedOpt.name,
                      code: String(selectedOpt.value).toUpperCase()
                    }));
                  }
                }}
                searchable={true}
              />
            ) : (
              <Input
                type="text"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., North America, Europe"
                required
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Code <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="e.g., NA, EU"
              required
            />
            <p className="text-xs text-slate-500 mt-1">Code will be automatically converted to uppercase</p>
          </div>
</div>

<div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
            <textarea
 className={textareaClass}
              rows={4}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Region description..."
            />
          </div>
</FormSection>

<FormSection title="People" step={1}>
<div className="grid gap-4 sm:grid-cols-2">
<div>
            <AsyncSelect
              label="Region Head"
              loadOptions={async (search) => {
                const res = await marketingAPI.getEmployees({
                  page: 1,
                  page_size: 20,
                  search: search || undefined,
                  status: 'active',
                });
                res.employees.forEach((e) => {
                  headUsernameMapRef.current.set(e.id, [e.first_name, e.last_name].filter(Boolean).join(' ').trim() || e.username || '');
                });
                return res.employees.map((e) => ({
                  value: e.id,
                  label: [e.first_name, e.last_name].filter(Boolean).join(' ').trim() || e.username || `#${e.id}`,
                }));
              }}
              value={formData.head_employee_id}
              onChange={(val) =>
                setFormData({
                  ...formData,
                  head_employee_id: val ? Number(val) : undefined,
                  head_username: val ? headUsernameMapRef.current.get(Number(val)) ?? undefined : undefined,
                })
              }
              placeholder="Select region head (optional)"
              initialOptions={
                formData.head_employee_id
                  ? [{ value: formData.head_employee_id, label: formData.head_username || `Employee #${formData.head_employee_id}` }]
                  : []
              }
            />
          </div>

          <div>
            <AsyncSelect
              label="Region Coordinator"
              loadOptions={async (search) => {
                const res = await marketingAPI.getEmployees({
                  page: 1,
                  page_size: 20,
                  search: search || undefined,
                  status: 'active',
                });
                res.employees.forEach((e) => {
                  coordinatorUsernameMapRef.current.set(e.id, [e.first_name, e.last_name].filter(Boolean).join(' ').trim() || e.username || '');
                  coordinatorEmailMapRef.current.set(e.id, e.email || '');
                });
                return res.employees.map((e) => ({
                  value: e.id,
                  label: [e.first_name, e.last_name].filter(Boolean).join(' ').trim() || e.username || `#${e.id}`,
                }));
              }}
              value={formData.coordinator_employee_id}
              onChange={(val) =>
                setFormData({
                  ...formData,
                  coordinator_employee_id: val ? Number(val) : undefined,
                  coordinator_username: val ? coordinatorUsernameMapRef.current.get(Number(val)) ?? undefined : undefined,
                  coordinator_email: val ? coordinatorEmailMapRef.current.get(Number(val)) ?? undefined : undefined,
                })
              }
              placeholder="Select region coordinator (optional)"
              initialOptions={
                formData.coordinator_employee_id
                  ? [{ value: formData.coordinator_employee_id, label: formData.coordinator_username || `Employee #${formData.coordinator_employee_id}` }]
                  : []
              }
            />
          </div>
</div>
</FormSection>

{isEdit && (
            <FormSection title="Employees in this Region" hint="Anyone listed here (including additional coordinators — they get the same access as the Region Coordinator above) must be removed before this region can be deleted." step={2}>
<div>
              {assignmentsLoading ? (
                <p className="text-sm text-slate-500">Loading...</p>
              ) : assignments.length === 0 ? (
                <p className="text-sm text-slate-500 italic mb-3">No employees assigned</p>
              ) : (
                <div className="space-y-1 mb-3">
                  {assignments.map((a) => (
                    <div key={a.id} className="flex items-center justify-between gap-2 py-1.5 px-2 rounded-md bg-slate-50">
                      <div className="flex items-center gap-2 min-w-0">
                        <User size={14} className="text-slate-500 shrink-0" />
                        <span className="text-sm text-slate-800 truncate">
                          {a.employee_name || a.employee_email || `Employee #${a.employee_id}`}
                        </span>
                        {a.role === 'head' && (
                          <Badge variant="outline" className="text-xs shrink-0">Head</Badge>
                        )}
                        {a.role === 'coordinator' && (
                          <Badge variant="outline" className="text-xs shrink-0 border-sky-200 text-sky-800 bg-sky-50">Coordinator</Badge>
                        )}
                        {a.role === 'supervisor' && (
                          <Badge variant="outline" className="text-xs shrink-0 border-amber-200 text-amber-800 bg-amber-50">Supervisor</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <RoleSelect value={a.role} onValueChange={(role) => { if (role !== a.role) setRoleChange({ assignment: a, role: role as RegionAssignmentRole }); }}>
                          <SelectTrigger aria-label="Role" className="h-8 w-32 text-[13px]"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {ROLE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                          </SelectContent>
                        </RoleSelect>
                        <Tooltip content="Remove from region">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => setRemoveAssignmentId(a.id)}
                          >
                            <Trash2 size={12} />
                          </Button>
                        </Tooltip>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-end gap-2 flex-wrap">
                <div className="flex-1 min-w-[200px]">
                  <AsyncSelect
                    label="Add employee"
                    loadOptions={async (search) => {
                      const res = await marketingAPI.getEmployees({
                        page: 1,
                        page_size: 20,
                        search: search || undefined,
                        status: 'active',
                      });
                      res.employees.forEach((e) => {
                        newEmployeeUsernameMapRef.current.set(e.id, [e.first_name, e.last_name].filter(Boolean).join(' ').trim() || e.username || '');
                        newEmployeeEmailMapRef.current.set(e.id, e.email || '');
                      });
                      return res.employees.map((e) => ({
                        value: e.id,
                        label: [e.first_name, e.last_name].filter(Boolean).join(' ').trim() || e.username || `#${e.id}`,
                      }));
                    }}
                    value={newEmployeeId}
                    onChange={(val) => setNewEmployeeId(val ? Number(val) : undefined)}
                    placeholder="Search and select employee..."
                  />
                </div>
                <div className="w-40">
                  <Select
                    label="Role"
                    options={ROLE_OPTIONS}
                    value={newEmployeeRole}
                    onChange={(val) => setNewEmployeeRole((val as RegionAssignmentRole) || 'employee')}
                    searchable={false}
                  />
                </div>
                <Button
                  type="button"
                  onClick={handleAddAssignment}
                  disabled={!newEmployeeId || addAssignmentSubmitting}
                  leftIcon={<UserPlus size={14} />}
                >
                  Add
                </Button>
              </div>
            </div>
</FormSection>
          )}

          <FormSection title="Settings" step={3}>
<SwitchRow id="is_active" label="Active" checked={formData.is_active ?? true} onChange={(v) => setFormData({ ...formData, is_active: v })} />
</FormSection>

<FormFooter>
            <Button type="button" variant="outline" onClick={() => navigate('/domains')}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEdit ? 'Update Region' : 'Create Region'}
            </Button>
          </FormFooter>
        </form>
      

      <ConfirmModal
        isOpen={roleChange != null}
        onClose={() => setRoleChange(null)}
        onConfirm={() => handleChangeAssignmentRole(roleChange!.assignment.id, roleChange!.role)}
        title="Change role"
        message={roleChange && (
          <RoleChange
            name={roleChange.assignment.employee_name || roleChange.assignment.employee_email || `Employee #${roleChange.assignment.employee_id}`}
            from={ROLE_OPTIONS.find((o) => o.value === roleChange.assignment.role)?.label ?? roleChange.assignment.role}
            to={ROLE_OPTIONS.find((o) => o.value === roleChange.role)?.label ?? roleChange.role}
          />
        )}
        confirmLabel="Change role"
        variant="primary"
      />

      <ConfirmModal
        isOpen={removeAssignmentId != null}
        onClose={() => setRemoveAssignmentId(null)}
        onConfirm={handleConfirmRemoveAssignment}
        title="Remove from region"
        message={(() => {
          const a = assignments.find((x) => x.id === removeAssignmentId);
          return a && <>Remove <b className="font-semibold text-slate-900">{a.employee_name || a.employee_email || `Employee #${a.employee_id}`}</b> from <b className="font-semibold text-slate-900">{formData.name || 'the region'}</b>? They will no longer have access.</>;
        })()}
        confirmLabel={removeSubmitting ? 'Removing...' : 'Remove'}
        cancelLabel="Cancel"
        variant="danger"
      />
    </PageLayout>
  );
};

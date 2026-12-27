/**
 * Organization Form – Create or edit organization; when editing, list/add plants.
 */
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { Badge } from '../components/befui/badge';
import { SwitchRow, textareaClass } from '../components/domains/FormParts';
import { Segmented } from '../components/befui/segmented';
import { Card } from '../components/ui/Card';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/befui/adapters';
import { PageLayout } from '../components/layout/PageLayout';
import { useApp } from '../App';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import {
  setOrganizationPlants,
  addOrganizationPlant,
  updateOrganizationPlant,
  removeOrganizationPlant,
  selectPlantsForOrganization,
} from '../store/slices/organizationPlantsSlice';
import { marketingAPI, Organization, Plant, Domain, Region } from '../lib/marketing-api';
import { INDIAN_STATES, INDUSTRY_OPTIONS } from '../constants';
import { ArrowLeft, Plus, MapPin, Building2, Layers, Pencil, Trash2 } from 'lucide-react';
import { getStoredMarketingScope } from '../lib/marketing-scope';
import { Tooltip } from '../UI/Tooltip';

const ORGANIZATION_SIZES = [
  { value: '1-10', label: '1-10 employees' },
  { value: '11-50', label: '11-50 employees' },
  { value: '51-200', label: '51-200 employees' },
  { value: '201-500', label: '201-500 employees' },
  { value: '501-1000', label: '501-1000 employees' },
  { value: '1000+', label: '1000+ employees' },
];

const TAB_PARAM = 'tab';
const TAB_ORGANIZATION = 'organization';
const TAB_PLANTS = 'plants';

export const OrganizationFormPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { id } = useParams<{ id: string }>();
  const { showToast } = useApp();
  const isEdit = Boolean(id);
  const canCreate = useAppSelector(selectHasPermission('marketing.create_organization'));
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_organization'));
  const canCreatePlant = useAppSelector(selectHasPermission('marketing.create_plant'));
  const canEditPlant = useAppSelector(selectHasPermission('marketing.edit_plant'));
  const canDeletePlant = useAppSelector(selectHasPermission('marketing.delete_plant'));

  const plants = useAppSelector(selectPlantsForOrganization(id));

  const activeTab = useMemo((): 'organization' | 'plants' => {
    const tab = searchParams.get(TAB_PARAM);
    return tab === TAB_PLANTS ? 'plants' : 'organization';
  }, [searchParams]);

  const setActiveTab = (tab: 'organization' | 'plants') => {
    if (tab === 'organization') {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete(TAB_PARAM);
        return next;
      }, { replace: true });
    } else {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set(TAB_PARAM, TAB_PLANTS);
        return next;
      }, { replace: true });
    }
  };

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [formData, setFormData] = useState<Partial<Organization>>({
    name: '',
    code: '',
    description: '',
    website: '',
    industry: '',
    is_active: true,
  });
  const [domains, setDomains] = useState<Domain[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [userDomainId, setUserDomainId] = useState<number | null>(null);
  const isExportDomain = useMemo(() => {
    const d = domains.find(x => x.id === userDomainId);
    return d?.is_export ?? false;
  }, [domains, userDomainId]);

  const [showAddPlant, setShowAddPlant] = useState(false);
  const [plantForm, setPlantForm] = useState<Partial<Plant>>({
    plant_name: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    country: '',
    postal_code: '',
    domain_id: undefined,
    region_id: undefined,
  });
  const [editingPlantId, setEditingPlantId] = useState<number | null>(null);
  const [editingPlantForm, setEditingPlantForm] = useState<Partial<Plant>>({});
  const [editPlantRegions, setEditPlantRegions] = useState<Region[]>([]);
  const [savingPlant, setSavingPlant] = useState(false);
  /** When creating: multiple plants to submit with the org */
  const [pendingPlants, setPendingPlants] = useState<Array<Partial<Plant>>>([]);

  useEffect(() => {
    const scope = getStoredMarketingScope();
    if (scope?.domain_id) setUserDomainId(scope.domain_id);
    marketingAPI.getDomains({ is_active: true, page: 1, page_size: 100 }).then(r => setDomains(r.items)).catch(() => {});
  }, []);

  useEffect(() => {
    const domainId = plantForm.domain_id ?? userDomainId;
    if (!domainId) return;
    marketingAPI.getRegions({ domain_id: domainId, is_active: true, page: 1, page_size: 100 }).then(r => setRegions(r.items)).catch(() => {});
  }, [plantForm.domain_id, userDomainId]);

  useEffect(() => {
    const domainId = editingPlantForm.domain_id ?? userDomainId;
    if (!domainId) { setEditPlantRegions([]); return; }
    marketingAPI.getRegions({ domain_id: domainId, is_active: true, page: 1, page_size: 100 }).then(r => setEditPlantRegions(r.items)).catch(() => setEditPlantRegions([]));
  }, [editingPlantForm.domain_id, userDomainId]);

  useEffect(() => {
    if (isEdit && id) {
      if (!canEdit) {
        showToast('You do not have permission to edit organizations', 'error');
        navigate('/database/organizations');
        return;
      }
      loadOrganization();
    } else {
      if (!canCreate) {
        showToast('You do not have permission to create organizations', 'error');
        navigate('/database/organizations');
        return;
      }
    }
  }, [id, isEdit, canCreate, canEdit]);

  const loadOrganization = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const org = await marketingAPI.getOrganization(parseInt(id));
      setFormData({
        name: org.name,
        code: org.code || '',
        description: org.description || '',
        website: org.website || '',
        industry: org.industry || '',
        organization_size: org.organization_size ?? undefined,
        is_active: org.is_active,
      });
      try {
        const plantsList = await marketingAPI.getOrganizationPlants(parseInt(id));
        dispatch(setOrganizationPlants({ organizationId: parseInt(id), plants: plantsList }));
      } catch (plantsErr: any) {
        dispatch(setOrganizationPlants({ organizationId: parseInt(id), plants: [] }));
        showToast(plantsErr?.message || 'Could not load organization plants', 'error');
      }
    } catch (e: any) {
      showToast(e.message || 'Failed to load organization', 'error');
      navigate('/database/organizations');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      if (!formData.name?.trim()) {
        showToast('Organization name is required', 'error');
        return;
      }
      if (isEdit && id) {
        await marketingAPI.updateOrganization(parseInt(id), formData);
        showToast('Organization updated', 'success');
      } else {
        if (pendingPlants.length === 0) {
          showToast('At least one plant is required', 'error');
          return;
        }
        const plantsToCreate = pendingPlants.filter((p) => p.plant_name?.trim());
        const payload = { ...formData, plants: plantsToCreate.length > 0 ? plantsToCreate : undefined };
        const created = await marketingAPI.createOrganization(payload);
        showToast('Organization created' + (plantsToCreate.length ? ` with ${plantsToCreate.length} plant(s)` : ''), 'success');
        navigate(`/organizations/${created.id}/edit`);
        return;
      }
      navigate('/database/organizations');
    } catch (e: any) {
      showToast(e.message || 'Failed to save organization', 'error');
    } finally {
      setIsSubmitting(false);
      submittingRef.current = false;
    }
  };

  const addPendingPlant = () => {
    setPendingPlants((prev) => [...prev, { plant_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '', postal_code: '', domain_id: undefined, region_id: undefined }]);
  };
  const updatePendingPlant = (index: number, field: keyof Plant, value: string | undefined) => {
    setPendingPlants((prev) => {
      const next = [...prev];
      (next[index] as any)[field] = value;
      return next;
    });
  };
  const removePendingPlant = (index: number) => {
    setPendingPlants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddPlant = async () => {
    if (!id || !plantForm.plant_name?.trim()) {
      showToast('Plant name is required', 'error');
      return;
    }
    try {
      const created = await marketingAPI.createOrganizationPlant(parseInt(id), plantForm);
      showToast('Plant added', 'success');
      setPlantForm({ plant_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '', postal_code: '', domain_id: undefined, region_id: undefined });
      setShowAddPlant(false);
      dispatch(addOrganizationPlant({ organizationId: parseInt(id), plant: created }));
    } catch (e: any) {
      showToast(e.message || 'Failed to add plant', 'error');
    }
  };

  const handleUpdatePlant = async () => {
    if (!id || editingPlantId == null || !editingPlantForm.plant_name?.trim()) {
      showToast('Plant name is required', 'error');
      return;
    }
    setSavingPlant(true);
    try {
      const updated = await marketingAPI.updateOrganizationPlant(parseInt(id), editingPlantId, editingPlantForm);
      showToast('Plant updated', 'success');
      setEditingPlantId(null);
      setEditingPlantForm({});
      dispatch(updateOrganizationPlant({ organizationId: parseInt(id), plant: updated }));
    } catch (e: any) {
      showToast(e.message || 'Failed to update plant', 'error');
    } finally {
      setSavingPlant(false);
    }
  };

  const [removingPlant, setRemovingPlant] = useState<number | null>(null);

  const handleDeletePlant = async (plantId: number) => {
    if (!id) return;
    try {
      await marketingAPI.deleteOrganizationPlant(parseInt(id), plantId);
      showToast('Plant removed', 'success');
      dispatch(removeOrganizationPlant({ organizationId: parseInt(id), plantId }));
      if (editingPlantId === plantId) {
        setEditingPlantId(null);
        setEditingPlantForm({});
      }
    } catch (e: any) {
      showToast(e.message || 'Failed to remove plant', 'error');
    }
  };

  const breadcrumbs = [
    { label: 'Database', href: '/database' },
    { label: 'Organizations', href: '/database/organizations' },
    { label: isEdit ? 'Edit Organization' : 'New Organization' },
  ];

  if (isLoading) {
    return (
      <PageLayout title={isEdit ? 'Edit Organization' : 'New Organization'} breadcrumbs={breadcrumbs}>
        <div className="p-8 text-center text-slate-500">Loading...</div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={isEdit ? 'Edit Organization' : 'New Organization'}
      breadcrumbs={breadcrumbs}
      actions={
        <Button variant="outline" size="sm" onClick={() => navigate('/database/organizations')} leftIcon={<ArrowLeft size={14} />}>
          Back
        </Button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Tabs: Organization | Plants */}
        <Segmented
          value={activeTab}
          onValueChange={setActiveTab}
          options={[
            { value: 'organization', label: <><Building2 /> Organization</> },
            { value: 'plants', label: <><Layers /> Organization Plants</> },
          ]}
        />

        {activeTab === 'organization' && (
        <Card>
          <div className="mb-4 border-b border-slate-100 pb-3">
            <h3 className="text-base font-semibold text-slate-900">Organization details</h3>
            <p className="text-sm text-slate-500">Name, notes, website, industry and size.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-3"><Input
            label="Organization name"
            value={formData.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            placeholder="e.g. Acme Corp"
          /></div>
          {/* <Input
            label="Code (optional)"
            value={formData.code || ''}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            placeholder="e.g. ACME"
          /> */}
          <div className="md:col-span-3">
            <label className="block text-[13px] font-medium leading-none text-bf-foreground mb-1.5">Important details / notes</label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={textareaClass}
              rows={3}
              placeholder="Important things about this organization"
            />
          </div>
          <Input
            label="Website"
            value={formData.website || ''}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            placeholder="https://..."
          />
          <Select
            label="Industry"
            options={INDUSTRY_OPTIONS}
            value={formData.industry || ''}
            onChange={(val) => setFormData({ ...formData, industry: (val as string) || '' })}
            placeholder="Select industry..."
          />
          <Select
            label="Size of organization"
            options={ORGANIZATION_SIZES}
            value={formData.organization_size}
            onChange={(val) => setFormData({ ...formData, organization_size: val as string })}
            placeholder="Select size"
            searchable
          />
          <div className="md:col-span-3"><SwitchRow id="is_active" label="Active" checked={formData.is_active ?? true} onChange={(checked) => setFormData({ ...formData, is_active: checked })} /></div>
          </div>
        </Card>
        )}

        {activeTab === 'plants' && (
        <>
        {/* When creating: add multiple plants in the same form */}
        {!isEdit && (
          <Card>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">Plants / Locations <Badge>{pendingPlants.length}</Badge></h3>
              <Button type="button" size="sm" variant="outline" onClick={addPendingPlant} leftIcon={<Plus size={14} />}>
                Add Plant
              </Button>
            </div>
            {pendingPlants.length === 0 && (
              <p className="text-sm text-slate-500 mb-4">You can add one or more plants now, or add them after creating the organization.</p>
            )}
            <ul className="space-y-4">
              {pendingPlants.map((p, index) => (
                <li key={index} className="grid gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 md:grid-cols-2">
                  <div className="flex items-center justify-between md:col-span-2">
                    <span className="text-sm font-semibold text-slate-800">Plant {index + 1}</span>
                    <Button type="button" size="sm" variant="ghost" onClick={() => removePendingPlant(index)} className="text-red-600 hover:text-red-700">
                      Remove
                    </Button>
                  </div>
                  <Input
                    containerClassName="md:col-span-2"
                    label="Plant name"
                    value={p.plant_name || ''}
                    onChange={(e) => updatePendingPlant(index, 'plant_name', e.target.value)}
                    placeholder="e.g. Main Plant"
                  />
                  <Input
                    containerClassName="md:col-span-2"
                    label="Address line 1"
                    value={p.address_line1 || ''}
                    onChange={(e) => updatePendingPlant(index, 'address_line1', e.target.value)}
                    placeholder="Address line 1"
                  />
                  <Input
                    containerClassName="md:col-span-2"
                    label="Address line 2"
                    value={p.address_line2 || ''}
                    onChange={(e) => updatePendingPlant(index, 'address_line2', e.target.value)}
                    placeholder="Address line 2"
                  />
                  <div className="contents">
                    <Input
                      label="City"
                      value={p.city || ''}
                      onChange={(e) => updatePendingPlant(index, 'city', e.target.value)}
                    />
                    <Select
                      label="State"
                      options={INDIAN_STATES}
                      value={p.state || ''}
                      onChange={(val) => updatePendingPlant(index, 'state', (val as string) || '')}
                      placeholder="Select or type state..."
                      isCombobox creatable searchable
                    />
                    <Input
                      label="Pin / Postal code"
                      value={p.postal_code || ''}
                      onChange={(e) => updatePendingPlant(index, 'postal_code', e.target.value)}
                    />
                    <Select
                      label={isExportDomain ? 'Country' : 'Region'}
                      options={[
                        { value: '', label: 'None' },
                        ...regions.map(r => ({ value: String(r.id), label: r.name })),
                      ]}
                      value={p.region_id ? String(p.region_id) : ''}
                      onChange={(val) => updatePendingPlant(index, 'region_id' as keyof Plant, val ? Number(val) : undefined as any)}
                      placeholder={isExportDomain ? 'Select country' : 'Select region'}
                      searchable
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {isEdit && id && (
          <Card>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">Plants / Locations <Badge>{plants.length}</Badge></h3>
              {canCreatePlant && (
                <Button type="button" size="sm" onClick={() => setShowAddPlant(true)} leftIcon={<Plus size={14} />}>
                  Add Plant
                </Button>
              )}
            </div>
            {plants.length === 0 && !showAddPlant && (
              <p className="text-sm text-slate-500">No plants yet. Add a plant with name, address, city, country, pin code.</p>
            )}
            <ul className="divide-y divide-slate-100">
              {plants.map((p) => (
                <li key={p.id} className="py-3">
                  {editingPlantId === p.id ? (
                    <div className="grid gap-3 rounded-lg bg-slate-50 p-4 md:grid-cols-2">
                      <Input
                        containerClassName="md:col-span-2"
                        label="Plant name"
                        value={editingPlantForm.plant_name || ''}
                        onChange={(e) => setEditingPlantForm(prev => ({ ...prev, plant_name: e.target.value }))}
                        required
                        placeholder="e.g. Main Plant"
                      />
                      <Input
                        containerClassName="md:col-span-2"
                        label="Address line 1"
                        value={editingPlantForm.address_line1 || ''}
                        onChange={(e) => setEditingPlantForm(prev => ({ ...prev, address_line1: e.target.value }))}
                        placeholder="Address line 1"
                      />
                      <Input
                        containerClassName="md:col-span-2"
                        label="Address line 2"
                        value={editingPlantForm.address_line2 || ''}
                        onChange={(e) => setEditingPlantForm(prev => ({ ...prev, address_line2: e.target.value }))}
                        placeholder="Address line 2"
                      />
                      <div className="contents">
                        <Input
                          label="City"
                          value={editingPlantForm.city || ''}
                          onChange={(e) => setEditingPlantForm(prev => ({ ...prev, city: e.target.value }))}
                        />
                        <Select
                          label="State"
                          options={INDIAN_STATES}
                          value={editingPlantForm.state || ''}
                          onChange={(val) => setEditingPlantForm(prev => ({ ...prev, state: (val as string) || '' }))}
                          placeholder="Select or type state..."
                          isCombobox creatable searchable
                        />
                        <Input
                          containerClassName="md:col-span-2"
                          label="Pin / Postal code"
                          value={editingPlantForm.postal_code || ''}
                          onChange={(e) => setEditingPlantForm(prev => ({ ...prev, postal_code: e.target.value }))}
                        />
                        <Select
                          label="Domain"
                          options={[
                            { value: '', label: 'None' },
                            ...domains.map(d => ({ value: String(d.id), label: d.name })),
                          ]}
                          value={editingPlantForm.domain_id ? String(editingPlantForm.domain_id) : ''}
                          onChange={(val) => setEditingPlantForm(prev => ({ ...prev, domain_id: val ? Number(val) : undefined, region_id: undefined }))}
                          placeholder="Select Domain"
                          searchable
                        />
                        <Select
                          label={isExportDomain ? 'Country' : 'Region'}
                          options={[
                            { value: '', label: 'None' },
                            ...editPlantRegions.map(r => ({ value: String(r.id), label: r.name })),
                          ]}
                          value={editingPlantForm.region_id ? String(editingPlantForm.region_id) : ''}
                          onChange={(val) => setEditingPlantForm(prev => ({ ...prev, region_id: val ? Number(val) : undefined }))}
                          placeholder={isExportDomain ? 'Select country' : 'Select region'}
                          searchable
                        />
                      </div>
                      <div className="flex gap-2 md:col-span-2">
                        <Button type="button" size="sm" disabled={savingPlant} onClick={handleUpdatePlant}>{savingPlant ? 'Saving...' : 'Save'}</Button>
                        <Button type="button" variant="outline" size="sm" onClick={() => { setEditingPlantId(null); setEditingPlantForm({}); }}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-600"><MapPin size={16} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900">{p.plant_name}</p>
                        {(p.address_line1 || p.city || p.state || p.country || p.postal_code) && (
                          <p className="text-sm text-slate-500">
                            {[p.address_line1, p.address_line2, p.city, p.state, p.country, p.postal_code].filter(Boolean).join(', ')}
                          </p>
                        )}
                      </div>
                      <div className="ml-auto flex items-center gap-1">
                        {canEditPlant && (
                          <Tooltip content="Edit Plant">
                            <Button
                              type="button"
                              variant="ghost"
                              size="xs"
                              className="w-8 h-8 p-0 border border-slate-200 bg-white text-blue-600 hover:text-blue-700 hover:bg-slate-50 transition-colors"
                              onClick={() => {
                                setEditingPlantId(p.id);
                                setEditingPlantForm({
                                  plant_name: p.plant_name || '',
                                  address_line1: p.address_line1 || '',
                                  address_line2: p.address_line2 || '',
                                  city: p.city || '',
                                  state: p.state || '',
                                  country: p.country || '',
                                  postal_code: p.postal_code || '',
                                  domain_id: p.domain_id ?? undefined,
                                  region_id: p.region_id ?? undefined,
                                });
                              }}
                            >
                              <Pencil size={15} strokeWidth={2} />
                            </Button>
                          </Tooltip>
                        )}
                        {canDeletePlant && (
                          <Tooltip content="Remove Plant">
                            <Button
                              type="button"
                              variant="ghost"
                              size="xs"
                              className="w-8 h-8 p-0 border border-slate-200 bg-white text-rose-500 hover:text-rose-600 hover:bg-slate-50 transition-colors"
                              onClick={() => setRemovingPlant(p.id)}
                            >
                              <Trash2 size={15} strokeWidth={2} />
                            </Button>
                          </Tooltip>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {showAddPlant && (
              <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 md:grid-cols-2">
                <Input
                  containerClassName="md:col-span-2"
                  label="Plant name"
                  value={plantForm.plant_name || ''}
                  onChange={(e) => setPlantForm({ ...plantForm, plant_name: e.target.value })}
                  required
                  placeholder="e.g. Main Plant"
                />
                <Input
                  containerClassName="md:col-span-2"
                  label="Address line 1"
                  value={plantForm.address_line1 || ''}
                  onChange={(e) => setPlantForm({ ...plantForm, address_line1: e.target.value })}
                  placeholder="Address line 1"
                />
                <Input
                  containerClassName="md:col-span-2"
                  label="Address line 2"
                  value={plantForm.address_line2 || ''}
                  onChange={(e) => setPlantForm({ ...plantForm, address_line2: e.target.value })}
                  placeholder="Address line 2"
                />
                <div className="contents">
                  <Input
                    label="City"
                    value={plantForm.city || ''}
                    onChange={(e) => setPlantForm({ ...plantForm, city: e.target.value })}
                  />
                  <Select
                    label="State"
                    options={INDIAN_STATES}
                    value={plantForm.state || ''}
                    onChange={(val) => setPlantForm({ ...plantForm, state: (val as string) || '' })}
                    placeholder="Select or type state..."
                    isCombobox creatable searchable
                  />
                  <Input
                    containerClassName="md:col-span-2"
                    label="Pin / Postal code"
                    value={plantForm.postal_code || ''}
                    onChange={(e) => setPlantForm({ ...plantForm, postal_code: e.target.value })}
                  />
                  <Select
                    label="Domain"
                    options={[
                      { value: '', label: 'None' },
                      ...domains.map(d => ({ value: String(d.id), label: d.name })),
                    ]}
                    value={plantForm.domain_id ? String(plantForm.domain_id) : ''}
                    onChange={(val) => setPlantForm({ ...plantForm, domain_id: val ? Number(val) : undefined, region_id: undefined })}
                    placeholder="Select Domain"
                    searchable
                  />
                  <Select
                    label={isExportDomain ? 'Country' : 'Region'}
                    options={[
                      { value: '', label: 'None' },
                      ...regions.map(r => ({ value: String(r.id), label: r.name })),
                    ]}
                    value={plantForm.region_id ? String(plantForm.region_id) : ''}
                    onChange={(val) => setPlantForm({ ...plantForm, region_id: val ? Number(val) : undefined })}
                    placeholder={isExportDomain ? 'Select country' : 'Select region'}
                    searchable
                  />
                </div>
                <div className="flex gap-2 md:col-span-2">
                  <Button type="button" size="sm" onClick={() => handleAddPlant()}>
                    Add Plant
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowAddPlant(false)}>Cancel</Button>
                </div>
              </div>
            )}
          </Card>
        )}
        </>
        )}

        <div className="flex justify-end gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isEdit ? 'Update Organization' : 'Create Organization'}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate('/database/organizations')}>
            Cancel
          </Button>
        </div>
      </form>
      <ConfirmModal isOpen={removingPlant !== null} onClose={() => setRemovingPlant(null)} onConfirm={() => handleDeletePlant(removingPlant!)}
        title="Remove plant" message="Remove this plant from the organization?" confirmLabel="Remove" variant="danger" />
    </PageLayout>
  );
};

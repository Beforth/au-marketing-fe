/**
 * Orders list – orders created from won leads. A table with a quick-view drawer; the Pipeline column shows how far each order is (terms, drawing, advance, work order, jobs).
 */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRestorableState, useScrollMemory } from '../hooks/useListMemory';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { DataTable, Column } from '../components/ui/DataTable';
import { SearchInput } from '../components/ui/SearchInput';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Pagination } from '../components/ui/Pagination';
import { Modal } from '../components/ui/Modal';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { SegmentToggle } from '../components/ui/SegmentToggle';
import { Tooltip } from '../UI/Tooltip';
import { Select } from '../components/ui/Select';
import { DatePicker } from '../components/ui/DatePicker';
import { FilterPopover } from '../components/ui/FilterPopover';
import { getStoredMarketingScope } from '../lib/marketing-scope';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { periodRange } from '../lib/period-ranges';
import { Pencil, User, Search, Plus, MoreHorizontal, Settings2, LayoutGrid, List, Trash2, ChevronRight, ChevronLeft, ArrowRight, FileText, Upload, Eye, Trophy, XCircle, Phone, Mail, Calendar } from 'lucide-react';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { PageLayout } from '../components/layout/PageLayout';
import { OrderPipeline, STAGE_LABEL } from '../components/orders/OrderPipeline';
import { OrderDrawer } from '../components/orders/OrderDrawer';
import { marketingAPI, type ReportScopeResponse, type Order, type OrderStatusOption, type OrderStatusGroup, type Lead, leadDisplayName, leadDisplayCompany, leadDisplayEmail } from '../lib/marketing-api';
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from '../lib/marketing-api';

/** Get initials from employee name (e.g. "John Doe" -> "JD"). */
function getInitials(name: string): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

type ViewMode = 'kanban' | 'table';
type OrdersTab = 'won' | 'lost';

function getContrastColor(hex: string): string {
  const h = hex.replace(/^#/, '');
  if (h.length !== 6) return '#111';
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5 ? '#fff' : '#111';
}

/** Lead's phone number for an order's linked lead, checking the same fallback fields the lead pages use. */
function getOrderLeadPhone(order: Order): string | undefined {
  const lead = order.lead as any;
  if (!lead) return undefined;
  return lead.phone || lead.mobile || lead.contact_phone || lead.contact?.mobile || lead.contact?.phone;
}

const DEFAULT_STATUS_COLOR = { bg: 'bg-slate-100/50', text: 'text-slate-700' };
const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  new: { bg: 'bg-blue-100/50', text: 'text-blue-700' },
  confirmed: { bg: 'bg-emerald-100/50', text: 'text-emerald-700' },
  in_production: { bg: 'bg-amber-100/50', text: 'text-amber-700' },
  shipped: { bg: 'bg-blue-100/50', text: 'text-blue-700' },
  delivered: { bg: 'bg-green-100/50', text: 'text-green-700' },
  cancelled: { bg: 'bg-rose-100/50', text: 'text-rose-700' },
};

export const OrdersPage: React.FC = () => {
  const { showToast } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const ordersTab: OrdersTab = tabParam === 'lost' ? 'lost' : 'won';
  const setOrdersTab = (tab: OrdersTab) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (tab === 'won') next.delete('tab');
      else next.set('tab', tab);
      return next;
    });
  };
  const viewParam = searchParams.get('view');
  const viewMode: ViewMode = 'table'; // Orders are a table with a quick-view drawer (no kanban)
  const setViewMode = (mode: ViewMode) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('view', mode);
      return next;
    });
  };
  const [orders, setOrders] = useState<Order[]>([]);
  const [lostLeads, setLostLeads] = useState<Lead[]>([]);
  const [lostLeadsTotal, setLostLeadsTotal] = useState(0);
  const [lostLeadsPage, setLostLeadsPage] = useState(1);
  const [lostLeadsLoading, setLostLeadsLoading] = useState(false);
  const [statuses, setStatuses] = useState<OrderStatusOption[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useRestorableState('orders:page', 1);
  const [pageSize, setPageSize] = useRestorableState('orders:pageSize', DEFAULT_PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  useScrollMemory('orders', !loading);
  const [stageFilter, setStageFilter] = useRestorableState<string>('orders:stageFilter', '');
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [searchTerm, setSearchTerm] = useRestorableState('orders:searchTerm', '');
  // Filters — same set (and behaviour) as the Leads board: Only mine, Hide Empty, employee, date range.
  const [createdByMeOnly, setCreatedByMeOnly] = useRestorableState('orders:createdByMeOnly', false);
  const [hideEmptyColumns, setHideEmptyColumns] = useRestorableState('orders:hideEmptyColumns', false);
  const [selectedAssignedToIds, setSelectedAssignedToIds] = useRestorableState<number[]>('orders:selectedAssignedToIds', []);
  const [showEmployeeFilterPopover, setShowEmployeeFilterPopover] = useState(false);
  const employeeFilterRef = React.useRef<HTMLDivElement>(null);
  const [isScopeLoading, setIsScopeLoading] = useState(true);
  const [reportScope, setReportScope] = useState<ReportScopeResponse | null>(() => {
    const cached = getStoredMarketingScope();
    if (!cached) return null;
    return {
      can_select_employee: cached.role !== 'self' && cached.role !== 'employee' && cached.role !== 'supervisor',
      employees: [],
      role: cached.role === 'supervisor' ? 'self' : cached.role === 'employee' ? 'self' : (cached.role as any),
      is_domain_coordinator: cached.is_domain_coordinator,
    };
  });
  const [dateFromInput, setDateFromInput] = useRestorableState('orders:dateFromInput', '');
  const [dateToInput, setDateToInput] = useRestorableState('orders:dateToInput', '');
  const [appliedDateFrom, setAppliedDateFrom] = useRestorableState('orders:appliedDateFrom', '');
  const [appliedDateTo, setAppliedDateTo] = useRestorableState('orders:appliedDateTo', '');
  const [dateRangePreset, setDateRangePreset] = useRestorableState<string>('orders:dateRangePreset', 'all');
  const isHeadOrAdmin = reportScope?.role !== 'self' && reportScope?.role !== undefined;
  const handlePresetChange = (preset: string) => {
    setDateRangePreset(preset);
    if (preset === 'custom') return;
    const now = new Date();
    const range = preset === 'this_month' ? [startOfMonth(now), endOfMonth(now)] : preset === 'this_quarter' ? (() => { const q = periodRange('quarter', now); return [new Date(`${q.date_from}T00:00:00`), new Date(`${q.date_to}T00:00:00`)]; })() : null; // financial-year quarter (Q1 = Apr–Jun), same as Domains
    const from = range ? format(range[0], 'yyyy-MM-dd') : '';
    const to = range ? format(range[1], 'yyyy-MM-dd') : '';
    setAppliedDateFrom(from);
    setAppliedDateTo(to);
    setDateFromInput(from);
    setDateToInput(to);
  };
  const [showOrderStatusModal, setShowOrderStatusModal] = useState(false);
  const [orderStatusGroups, setOrderStatusGroups] = useState<OrderStatusGroup[]>([]);
  const [orderStatusesFull, setOrderStatusesFull] = useState<OrderStatusOption[]>([]);
  const [editingGroup, setEditingGroup] = useState<OrderStatusGroup | null>(null);
  const [addingGroup, setAddingGroup] = useState(false);
  const [groupForm, setGroupForm] = useState({ code: '', label: '', expected_duration_days: undefined as number | undefined, display_order: 0, is_active: true, hex_color: '' as string });
  const [savingGroup, setSavingGroup] = useState(false);
  const [deleteGroupId, setDeleteGroupId] = useState<number | null>(null);
  const [editingStatus, setEditingStatus] = useState<OrderStatusOption | null>(null);
  const [statusForm, setStatusForm] = useState({ code: '', label: '', display_order: 0, group_id: undefined as number | undefined, is_active: true, is_final: false, hex_color: '', attachment_required_on_kanban_change: false });
  const [savingStatus, setSavingStatus] = useState(false);
  const [deleteStatusId, setDeleteStatusId] = useState<number | null>(null);
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_lead'));
  const canDelete = useAppSelector(selectHasPermission('marketing.delete_lead'));
  const [draggedOrderId, setDraggedOrderId] = useState<number | null>(null);
  const [dragOverStatusId, setDragOverStatusId] = useState<number | null | 'none'>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [statusChangePending, setStatusChangePending] = useState<{ orderId: number; currentStatusId: number | null; newStatusId: number | null } | null>(null);
  const [statusChangeForm, setStatusChangeForm] = useState({ title: '', description: '' });
  const [statusChangeAttachments, setStatusChangeAttachments] = useState<{ id: string; file: File | null; title: string }[]>([{ id: crypto.randomUUID(), file: null, title: '' }]);
  const [statusChangeSubmitting, setStatusChangeSubmitting] = useState(false);
  const [deleteOrderId, setDeleteOrderId] = useState<number | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const didDragRef = React.useRef(false);
  const autoScrollTargetRef = React.useRef<{ el: HTMLDivElement; velocity: number } | null>(null);
  const autoScrollRafRef = React.useRef<number | null>(null);
  const pendingToStatus = statusChangePending ? statuses.find((s) => s.id === statusChangePending.newStatusId) : null;
  const pendingIsLost = /lost/i.test(`${pendingToStatus?.code || ''} ${pendingToStatus?.label || ''}`);
  const pendingStatusRequiresAttachment = Boolean(pendingToStatus?.attachment_required_on_kanban_change);

  const toggleGroupCollapsed = useCallback((key: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await marketingAPI.getOrders({
        page,
        page_size: pageSize,
        stage: stageFilter || undefined,
        date_from: isHeadOrAdmin && appliedDateFrom ? appliedDateFrom : undefined,
        date_to: isHeadOrAdmin && appliedDateTo ? appliedDateTo : undefined,
        assigned_to: selectedAssignedToIds.length > 0 ? selectedAssignedToIds : undefined,
        created_by_me: createdByMeOnly || undefined,
      });
      setOrders(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (e: any) {
      showToast(e?.message || 'Failed to load orders', 'error');
      setOrders([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [viewMode, page, pageSize, stageFilter, isHeadOrAdmin, appliedDateFrom, appliedDateTo, selectedAssignedToIds, createdByMeOnly, showToast]);

  const loadLostLeads = useCallback(async () => {
    setLostLeadsLoading(true);
    try {
      const res = await marketingAPI.getLeads({
        page: lostLeadsPage,
        page_size: DEFAULT_PAGE_SIZE,
        lost_only: true,
      });
      setLostLeads(res.items);
      setLostLeadsTotal(res.total);
    } catch (e: any) {
      showToast(e?.message || 'Failed to load lost leads', 'error');
      setLostLeads([]);
      setLostLeadsTotal(0);
    } finally {
      setLostLeadsLoading(false);
    }
  }, [lostLeadsPage, showToast]);

  useEffect(() => {
    if (ordersTab === 'won') loadOrders();
  }, [ordersTab, loadOrders]);

  useEffect(() => {
    if (ordersTab === 'lost') loadLostLeads();
  }, [ordersTab, loadLostLeads]);

  useEffect(() => {
    marketingAPI.getOrderStatuses({ is_active: true }).then((list) => {
      setStatuses(list);
      setOrderStatusesFull(list);
    }).catch(() => setStatuses([]));
  }, []);

  useEffect(() => {
    marketingAPI.getOrderStatusGroups().then(setOrderStatusGroups).catch(() => setOrderStatusGroups([]));
  }, []);

  useEffect(() => {
    setIsScopeLoading(true);
    marketingAPI.getReportsScope()
      .then(setReportScope)
      .catch(() => setReportScope(null))
      .finally(() => setIsScopeLoading(false));
  }, []);

  const openOrderStatusModal = () => {
    setEditingGroup(null);
    setEditingStatus(null);
    setAddingGroup(false);
    setGroupForm({ code: '', label: '', expected_duration_days: undefined, display_order: orderStatusGroups.length, is_active: true, hex_color: '' });
    setStatusForm({ code: '', label: '', display_order: 0, group_id: undefined, is_active: true, is_final: false, hex_color: '', attachment_required_on_kanban_change: false });
    setShowOrderStatusModal(true);
    marketingAPI.getOrderStatusGroups().then(setOrderStatusGroups).catch(() => setOrderStatusGroups([]));
    marketingAPI.getOrderStatuses().then((list) => {
      setOrderStatusesFull(list);
      setStatuses(list.filter((s) => s.is_active));
    }).catch(() => setOrderStatusesFull([]));
  };

  const saveOrderGroup = async () => {
    if (!groupForm.label.trim()) {
      showToast('Group label is required', 'error');
      return;
    }
    const code = (groupForm.code || groupForm.label).trim().toLowerCase().replace(/\s+/g, '_');
    setSavingGroup(true);
    try {
      if (editingGroup) {
        await marketingAPI.updateOrderStatusGroup(editingGroup.id, { code, label: groupForm.label.trim(), expected_duration_days: groupForm.expected_duration_days ?? undefined, display_order: groupForm.display_order, is_active: groupForm.is_active, hex_color: groupForm.hex_color?.trim() || undefined });
        showToast('Group updated', 'success');
      } else {
        await marketingAPI.createOrderStatusGroup({ code, label: groupForm.label.trim(), expected_duration_days: groupForm.expected_duration_days ?? undefined, display_order: groupForm.display_order, is_active: groupForm.is_active, hex_color: groupForm.hex_color?.trim() || undefined });
        showToast('Group created', 'success');
      }
      const list = await marketingAPI.getOrderStatusGroups();
      setOrderStatusGroups(list);
      setEditingGroup(null);
      setAddingGroup(false);
      setGroupForm({ code: '', label: '', expected_duration_days: undefined, display_order: list.length, is_active: true, hex_color: '' });
    } catch (e: any) {
      showToast(e?.message || 'Failed to save group', 'error');
    } finally {
      setSavingGroup(false);
    }
  };

  const cancelOrderGroupForm = () => {
    setAddingGroup(false);
    setEditingGroup(null);
    setGroupForm({ code: '', label: '', expected_duration_days: undefined, display_order: orderStatusGroups.length, is_active: true, hex_color: '' });
  };

  const openAddOrderStatusToGroup = (groupId: number) => {
    setEditingStatus(null);
    const statusesInGroup = orderStatusesFull.filter((s) => s.group_id === groupId);
    setStatusForm({ code: '', label: '', display_order: statusesInGroup.length, group_id: groupId, is_active: true, is_final: false, hex_color: '', attachment_required_on_kanban_change: false });
    setShowOrderStatusModal(true);
  };

  const openEditOrderStatus = (s: OrderStatusOption) => {
    setEditingStatus(s);
    setStatusForm({ code: s.code, label: s.label, display_order: s.display_order, group_id: s.group_id ?? undefined, is_active: s.is_active, is_final: s.is_final ?? false, hex_color: s.hex_color ?? '', attachment_required_on_kanban_change: s.attachment_required_on_kanban_change ?? false });
  };

  const saveOrderStatus = async () => {
    if (!statusForm.label.trim()) {
      showToast('Label is required', 'error');
      return;
    }
    const code = (statusForm.code || statusForm.label).trim().toLowerCase().replace(/\s+/g, '_');
    setSavingStatus(true);
    try {
      if (editingStatus) {
        await marketingAPI.updateOrderStatus(editingStatus.id, { code, label: statusForm.label.trim(), display_order: statusForm.display_order, group_id: statusForm.group_id ?? undefined, is_active: statusForm.is_active, is_final: statusForm.is_final, hex_color: statusForm.hex_color?.trim() || undefined, attachment_required_on_kanban_change: statusForm.attachment_required_on_kanban_change });
        showToast('Status updated', 'success');
      } else {
        await marketingAPI.createOrderStatus({ code, label: statusForm.label.trim(), group_id: statusForm.group_id ?? undefined, display_order: statusForm.display_order, is_active: statusForm.is_active, is_final: statusForm.is_final, hex_color: statusForm.hex_color?.trim() || undefined, attachment_required_on_kanban_change: statusForm.attachment_required_on_kanban_change });
        showToast('Status created', 'success');
      }
      const list = await marketingAPI.getOrderStatuses();
      setOrderStatusesFull(list);
      setStatuses(list.filter((s) => s.is_active));
      setEditingStatus(null);
      setStatusForm({ code: '', label: '', display_order: 0, group_id: undefined, is_active: true, is_final: false, hex_color: '', attachment_required_on_kanban_change: false });
    } catch (e: any) {
      showToast(e?.message || 'Failed to save status', 'error');
    } finally {
      setSavingStatus(false);
    }
  };

  const confirmDeleteOrderGroup = async () => {
    if (deleteGroupId == null) return;
    try {
      await marketingAPI.deleteOrderStatusGroup(deleteGroupId);
      showToast('Group deleted', 'success');
      const list = await marketingAPI.getOrderStatusGroups();
      setOrderStatusGroups(list);
      setDeleteGroupId(null);
    } catch (e: any) {
      showToast(e?.message || 'Failed to delete group', 'error');
    }
  };

  const confirmDeleteOrderStatus = async () => {
    if (deleteStatusId == null) return;
    try {
      await marketingAPI.deleteOrderStatus(deleteStatusId);
      showToast('Status deleted', 'success');
      const list = await marketingAPI.getOrderStatuses();
      setOrderStatusesFull(list);
      setStatuses(list.filter((s) => s.is_active));
      setDeleteStatusId(null);
    } catch (e: any) {
      showToast(e?.message || 'Failed to delete status', 'error');
    }
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  const confirmDeleteOrder = async () => {
    if (deleteOrderId == null) return;
    try {
      await marketingAPI.deleteOrder(deleteOrderId);
      showToast('Order deleted', 'success');
      setOrders((prev) => prev.filter((o) => o.id !== deleteOrderId));
      setTotal((t) => Math.max(0, t - 1));
      setDeleteOrderId(null);
    } catch (e: any) {
      showToast(e?.message || 'Failed to delete order', 'error');
    }
  };

  const handleOrderDragStart = (e: React.DragEvent, order: Order) => {
    if (!canEdit) return;
    didDragRef.current = false;
    const payload = JSON.stringify({ orderId: order.id, currentStatusId: order.status_id ?? null });
    e.dataTransfer.setData('application/json', payload);
    e.dataTransfer.setData('text/plain', payload);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedOrderId(order.id);
  };
  const handleOrderDragEnd = () => {
    setDraggedOrderId(null);
    setDragOverStatusId(null);
    stopAutoScroll();
    setTimeout(() => { didDragRef.current = false; }, 0);
  };
  const handleColumnDragOver = (e: React.DragEvent, statusId: number | 'none') => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverStatusId(statusId);
  };
  const handleColumnDragLeave = () => {
    setDragOverStatusId(null);
  };

  const runAutoScroll = () => {
    const target = autoScrollTargetRef.current;
    if (!target || target.velocity === 0) {
      autoScrollRafRef.current = null;
      return;
    }
    target.el.scrollLeft += target.velocity;
    autoScrollRafRef.current = requestAnimationFrame(runAutoScroll);
  };

  /** Scrolls a kanban scroll container (board row or a group's status row) when a dragged card nears its left/right edge. */
  const handleBoardDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const rect = container.getBoundingClientRect();
    const EDGE = 80; // px from the edge that starts auto-scrolling
    const MAX_SPEED = 16; // px per animation frame at the very edge
    let velocity = 0;
    if (e.clientX < rect.left + EDGE) {
      velocity = -MAX_SPEED * (1 - Math.max(0, e.clientX - rect.left) / EDGE);
    } else if (e.clientX > rect.right - EDGE) {
      velocity = MAX_SPEED * (1 - Math.max(0, rect.right - e.clientX) / EDGE);
    }
    if (velocity === 0) {
      if (autoScrollTargetRef.current?.el === container) autoScrollTargetRef.current = null;
      return;
    }
    autoScrollTargetRef.current = { el: container, velocity };
    if (autoScrollRafRef.current == null) {
      autoScrollRafRef.current = requestAnimationFrame(runAutoScroll);
    }
  };

  const stopAutoScroll = () => {
    autoScrollTargetRef.current = null;
    if (autoScrollRafRef.current != null) {
      cancelAnimationFrame(autoScrollRafRef.current);
      autoScrollRafRef.current = null;
    }
  };

  /** True if order is in Won (final) or Lost status – these orders are not draggable. */
  const isWonOrLostOrderStatus = (statusId: number | null): boolean => {
    if (statusId == null) return false;
    const s = statuses.find((x) => x.id === statusId);
    if (!s) return false;
    if (s.is_final) return true;
    const text = `${s.code || ''} ${s.label || ''}`.toLowerCase();
    return text.includes('lost');
  };

  const applyOrderStatusChange = async (
    orderId: number,
    currentStatusId: number | null,
    newStatusId: number | null,
    reason: string
  ) => {
    const enteredTitle = statusChangeForm.title.trim();
    const enteredDescription = statusChangeForm.description.trim();
    const toUpload = statusChangeAttachments.filter((a) => a.file);
    const toLabel = newStatusId != null ? statuses.find((s) => s.id === newStatusId)?.label ?? 'No status' : 'No status';
    const fromLabel = currentStatusId != null ? statuses.find((s) => s.id === currentStatusId)?.label ?? 'No status' : 'No status';
    // Title/description are optional: if left blank, the log explains the move in plain words.
    const logTitle = enteredTitle || `Status changed: ${fromLabel} → ${toLabel}`;
    const logDescription = enteredDescription || `This order was moved from "${fromLabel}" to "${toLabel}".`;
    if (/lost/i.test(toLabel) && enteredDescription.length < 100) {
      showToast('Please write at least 100 characters in the description when moving an order to Lost', 'error');
      return;
    }
    const targetStatus = newStatusId != null ? statuses.find((s) => s.id === newStatusId) : null;
    const requiresAttachment = Boolean(targetStatus?.attachment_required_on_kanban_change);
    if (requiresAttachment && toUpload.length === 0) {
      showToast('At least one attachment is required', 'error');
      return;
    }
    setUpdatingOrderId(orderId);
    setStatusChangeSubmitting(true);
    try {
      const created = await marketingAPI.createOrderActivity(orderId, {
        activity_type: 'order_status_change',
        title: logTitle,
        description: logDescription,
        from_status_id: currentStatusId ?? undefined,
        to_status_id: newStatusId ?? undefined,
        activity_date: new Date().toISOString(),
      });
      await marketingAPI.uploadOrderActivityAttachments(orderId, created.id, toUpload.map((a) => a.file!));
      await marketingAPI.updateOrder(orderId, {
        status_id: newStatusId ?? null,
        status_change_reason: reason.trim() || logDescription,
        skip_status_log: true, // this dialog already saved its own log entry above
      });
      showToast('Order status updated and log saved', 'success');
      const newOption = newStatusId != null ? statuses.find((s) => s.id === newStatusId) : null;
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status_id: newStatusId ?? undefined, status_option: newOption ?? undefined, status: newOption?.code ?? undefined } : o
        )
      );
      setStatusChangePending(null);
      setStatusChangeForm({ title: '', description: '' });
      setStatusChangeAttachments([{ id: crypto.randomUUID(), file: null, title: '' }]);
    } catch (err: any) {
      showToast(err?.message || 'Failed to update order status', 'error');
    } finally {
      setStatusChangeSubmitting(false);
      setUpdatingOrderId(null);
      setDraggedOrderId(null);
    }
  };

  const handleColumnDrop = async (e: React.DragEvent, newStatusId: number | null) => {
    e.preventDefault();
    e.stopPropagation();
    didDragRef.current = true;
    setDragOverStatusId(null);
    const raw = e.dataTransfer.getData('application/json');
    if (!raw) return;
    let orderId: number;
    let currentStatusId: number | null;
    try {
      ({ orderId, currentStatusId } = JSON.parse(raw));
    } catch {
      return;
    }
    if (currentStatusId === newStatusId) return;
    setStatusChangePending({ orderId, currentStatusId, newStatusId });
    setStatusChangeForm({ title: '', description: '' });
    setStatusChangeAttachments([{ id: crypto.randomUUID(), file: null, title: '' }]);
    setDraggedOrderId(null);
  };

  const handleConfirmStatusChange = async () => {
    if (!statusChangePending) return;
    const reason = statusChangeForm.description.trim();
    await applyOrderStatusChange(
      statusChangePending.orderId,
      statusChangePending.currentStatusId,
      statusChangePending.newStatusId,
      reason
    );
  };

  const displayOrders = searchTerm.trim()
    ? orders.filter((o) => {
        const term = searchTerm.toLowerCase();
        if ((o.series || '').toLowerCase().includes(term)) return true;
        if (o.lead) {
          const name = leadDisplayName(o.lead);
          const company = leadDisplayCompany(o.lead);
          if (name.toLowerCase().includes(term) || company.toLowerCase().includes(term)) return true;
        }
        return false;
      })
    : orders;

  const ordersByStatus = useMemo(() => {
    const map: Record<string, Order[]> = {};
    statuses.forEach((s) => { map[s.code] = []; });
    map[''] = []; // orders with no status (e.g. null status_id) so they show in "No status" column
    displayOrders.forEach((o) => {
      const code = o.status_option?.code ?? statuses.find((s) => s.id === o.status_id)?.code ?? o.status ?? '';
      const key = code || '';
      if (!map[key]) map[key] = [];
      map[key].push(o);
    });
    // Latest first, older at the bottom (same as the Leads board).
    Object.keys(map).forEach((code) => {
      map[code].sort((a, b) => {
        const timeA = new Date(a.updated_at || a.last_activity_date || a.created_at || 0).getTime() || a.id;
        const timeB = new Date(b.updated_at || b.last_activity_date || b.created_at || 0).getTime() || b.id;
        return timeB - timeA;
      });
    });
    return map;
  }, [displayOrders, statuses]);

  /** Status groups for kanban: each group has a container with label and its status columns (same as Leads). */
  const statusGroupsForBoard = useMemo(() => {
    const activeStatuses = statuses.filter((s) => s.is_active);
    const order = [...orderStatusGroups.filter((g) => g.is_active).map((g) => g.id), 'none' as const];
    return order.map((groupId): { groupId: number | 'none'; groupLabel: string; statuses: OrderStatusOption[] } => {
      const statusesInGroup = activeStatuses.filter((s) => (s.group_id ?? null) === (groupId === 'none' ? null : groupId));
      const groupLabel = groupId === 'none' ? '— No group —' : orderStatusGroups.find((g) => g.id === groupId)?.label ?? `Group #${groupId}`;
      return { groupId, groupLabel, statuses: statusesInGroup };
    }).filter((block) => block.statuses.length > 0);
  }, [statuses, orderStatusGroups]);

  const columns: Column<Order>[] = [
    {
      key: 'series',
      label: 'Order',
      render: (o) => (
        <div className="leading-tight">
          <div className="text-sm font-semibold text-blue-600">{o.series || `#${o.id}`}</div>
          <div className="text-xs text-slate-500">{o.created_at ? new Date(o.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' }) : ''}</div>
        </div>
      ),
    },
    {
      key: 'lead',
      label: 'From lead',
      render: (o) => {
        const lead = o.lead;
        if (!lead) return '—';
        const company = leadDisplayCompany(lead);
        return (
          <div className="min-w-0 leading-tight">
            <div className="truncate text-sm font-medium text-slate-800">{leadDisplayName(lead)}</div>
            <div className="truncate text-xs text-slate-500">{[lead.series, company].filter(Boolean).join(' · ')}</div>
          </div>
        );
      },
    },
    {
      key: 'order_value',
      label: 'Value',
      align: 'right',
      render: (o) => <span className="text-sm font-semibold tabular-nums text-slate-900">{o.order_value != null ? `₹${Number(o.order_value).toLocaleString('en-IN')}` : '—'}</span>,
    },
    {
      key: 'assigned_to_username',
      label: 'Assigned to',
      render: (o) => o.assigned_to_username ? (
        <div className="flex items-center gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-blue-50 text-[10px] font-semibold text-blue-700">{getInitials(o.assigned_to_username)}</span>
          <span className="truncate text-sm text-slate-700">{o.assigned_to_username}</span>
        </div>
      ) : <span className="text-sm text-slate-400">Unassigned</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: false,
      render: (o) => {
        const hex = o.status_option?.hex_color || '#64748b';
        return (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold" style={{ backgroundColor: `${hex}1a`, color: hex }}>
            <span className="size-1.5 rounded-full" style={{ backgroundColor: hex }} />
            {o.status_option?.label ?? o.status ?? '—'}
          </span>
        );
      },
    },
    {
      key: 'stage',
      label: 'Pipeline',
      sortable: false,
      render: (o) => (
        <div className="space-y-1">
          <OrderPipeline order={o} compact />
          <div className="text-xs text-slate-500">{o.stage === 'complete' ? 'All steps done' : `Next: ${STAGE_LABEL[o.stage ?? 'terms']}`}</div>
        </div>
      ),
    },
    {
      key: 'updated_at',
      label: 'Updated',
      render: (o) => <span className="whitespace-nowrap text-sm text-slate-500">{o.updated_at ? new Date(o.updated_at).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—'}</span>,
    },
    {
      key: 'actions',
      label: '',
      sortable: false,
      align: 'right',
      render: (o) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Tooltip content="Quick view">
            <Button variant="ghost" size="xs" className="w-8 h-8 p-0 text-blue-500 hover:text-blue-600 hover:bg-transparent transition-colors" onClick={() => setViewOrder(o)}>
              <Eye size={15} strokeWidth={2} />
            </Button>
          </Tooltip>
          {canEdit && (
            <Tooltip content="Edit order">
              <Button variant="ghost" size="xs" className="w-8 h-8 p-0 text-slate-500 hover:text-slate-700 hover:bg-transparent transition-colors" onClick={() => navigate(`/orders/${o.id}`)}>
                <Pencil size={15} strokeWidth={2} />
              </Button>
            </Tooltip>
          )}
          {canDelete && (
            <Tooltip content="Delete order">
              <Button
                variant="ghost"
                size="xs"
                className="w-8 h-8 p-0 text-rose-500 hover:text-rose-600 hover:bg-transparent transition-colors"
                onClick={() => setDeleteOrderId(o.id)}
              >
                <Trash2 size={15} strokeWidth={2} />
              </Button>
            </Tooltip>
          )}
        </div>
      ),
    },
  ];

  const breadcrumbs = [{ label: 'Orders', href: '/orders' }];
  return (
    <PageLayout
      title="Orders"
      description={ordersTab === 'won' ? 'Orders created from won leads. Click an order for a quick view.' : 'Lost leads and their enquiry logs (including reason for loss).'}
      breadcrumbs={breadcrumbs}
    >
      <div className="space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <SegmentToggle<OrdersTab>
            value={ordersTab}
            onChange={setOrdersTab}
            options={[
              { value: 'won', label: 'Won', icon: Trophy },
              { value: 'lost', label: 'Lost', icon: XCircle },
            ]}
            className="h-9 min-w-[180px]"
            layoutId="orders-tab"
          />
          {ordersTab === 'won' && (
            <>
              <SearchInput
                placeholder="Search by order ref, lead name, company, email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClear={() => setSearchTerm('')}
                containerClassName="max-w-md min-w-56 flex-1"
              />
              {((isScopeLoading && reportScope?.can_select_employee) || (reportScope && reportScope.employees.length > 0)) && (
                <>
                  <button
                    type="button"
                    onClick={() => setCreatedByMeOnly((v) => !v)}
                    className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold transition-all border ${
                      createdByMeOnly
                        ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-xs'
                        : 'bg-slate-50 text-slate-500 border-slate-200 hover:text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <User size={12} />
                    Only mine
                  </button>
                  <div ref={employeeFilterRef} className="flex items-center gap-1.5 ml-1">
                    {isScopeLoading ? (
                      <div className="flex items-center gap-1 animate-pulse">
                        <div className="w-7 h-7 rounded-full bg-slate-200" />
                        <div className="w-7 h-7 rounded-full bg-slate-200 -ml-1.5" />
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center -space-x-1.5">
                          {selectedAssignedToIds.slice(0, 4).map((eid) => {
                            const emp = reportScope?.employees.find((e) => e.id === eid);
                            return (
                              <Tooltip key={eid} content={emp?.name ?? `Employee ${eid}`}>
                                <div className="w-7 h-7 rounded-full border-2 border-white bg-blue-50 text-blue-700 flex items-center justify-center text-[9px] font-bold shadow-xs ring-1 ring-slate-100">
                                  {emp ? getInitials(emp.name) : '?'}
                                </div>
                              </Tooltip>
                            );
                          })}
                        </div>
                        <Tooltip content="Filter by employee">
                          <button
                            type="button"
                            onClick={() => setShowEmployeeFilterPopover((v) => !v)}
                            className="w-7 h-7 rounded-full border border-dashed border-slate-300 text-slate-400 hover:border-blue-400 hover:text-blue-600 flex items-center justify-center transition-all bg-white hover:shadow-xs"
                          >
                            <Plus size={12} strokeWidth={2.5} />
                          </button>
                        </Tooltip>
                      </>
                    )}
                  </div>
                </>
              )}
              {isHeadOrAdmin && (
                <div className="flex items-center gap-2 shrink-0">
                  {isScopeLoading ? (
                    <div className="w-[140px] h-8 bg-slate-100 rounded-lg animate-pulse" />
                  ) : (
                    <Select
                      value={dateRangePreset}
                      onChange={(v) => handlePresetChange(String(v || 'all'))}
                      options={[
                        { value: 'all', label: 'All Time' },
                        { value: 'this_month', label: 'This Month' },
                        { value: 'this_quarter', label: 'This Quarter' },
                        { value: 'custom', label: 'Custom Range...' },
                      ]}
                      placeholder="Select range"
                      containerClassName="w-[140px]"
                      triggerClassName="h-8 text-[11px]"
                      searchable={false}
                      clearable={false}
                    />
                  )}
                  {(appliedDateFrom || appliedDateTo) && (
                    <button
                      type="button"
                      onClick={() => {
                        setDateFromInput('');
                        setDateToInput('');
                        setAppliedDateFrom('');
                        setAppliedDateTo('');
                        setDateRangePreset('all');
                      }}
                      className="text-[10px] font-bold uppercase tracking-wider text-rose-500 hover:text-rose-700 underline px-1"
                    >
                      Clear
                    </button>
                  )}
                </div>
              )}
              <select
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                value={stageFilter}
                onChange={(e) => { setStageFilter(e.target.value); setPage(1); }}
              >
                <option value="">All stages</option>
                {Object.entries(STAGE_LABEL).map(([k, label]) => (
                  <option key={k} value={k}>{k === 'complete' ? 'Complete' : `Waiting for: ${label}`}</option>
                ))}
              </select>
            </>
          )}
        </div>

        {ordersTab === 'won' && isHeadOrAdmin && dateRangePreset === 'custom' && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1">Custom range:</span>
            <DatePicker value={dateFromInput} onChange={(v) => setDateFromInput(v || '')} className="w-[160px]" placeholder="From" inputSize="sm" />
            <span className="text-slate-300 text-[10px] font-bold">to</span>
            <DatePicker value={dateToInput} onChange={(v) => setDateToInput(v || '')} className="w-[160px]" placeholder="To" inputSize="sm" />
            <Button
              size="sm"
              variant="primary"
              className="h-9 px-4 text-xs font-semibold"
              onClick={() => {
                setAppliedDateFrom(dateFromInput);
                setAppliedDateTo(dateToInput);
              }}
            >
              Apply
            </Button>
          </div>
        )}

        <FilterPopover
          isOpen={showEmployeeFilterPopover}
          onClose={() => setShowEmployeeFilterPopover(false)}
          triggerRef={employeeFilterRef}
          onClear={() => setSelectedAssignedToIds([])}
        >
          <div className="p-2 min-w-[200px] max-h-[280px] overflow-y-auto">
            <p className="text-xs font-medium text-slate-600 mb-2">Filter by assigned employee</p>
            {reportScope && reportScope.employees.map((emp) => (
              <label key={emp.id} className="flex items-center gap-2 py-1.5 cursor-pointer hover:bg-slate-50 rounded-sm px-1">
                <input
                  type="checkbox"
                  checked={selectedAssignedToIds.includes(emp.id)}
                  onChange={() => setSelectedAssignedToIds((prev) => (prev.includes(emp.id) ? prev.filter((id) => id !== emp.id) : [...prev, emp.id]))}
                  className="rounded-sm border-slate-300 text-blue-600"
                />
                <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] font-medium shrink-0">
                  {getInitials(emp.name)}
                </span>
                <span className="text-sm text-slate-800 truncate">{emp.name}</span>
              </label>
            ))}
          </div>
        </FilterPopover>

        {ordersTab === 'lost' ? (
          <Card noPadding contentClassName="py-0" className="overflow-hidden">
            {lostLeadsLoading ? (
              <div className="py-12 text-center text-slate-500">Loading lost leads...</div>
            ) : lostLeads.length === 0 ? (
              <div className="py-24 text-center">
                <p className="text-slate-900 font-semibold">No lost leads</p>
                <p className="text-slate-500 text-sm mt-2">Leads marked as Lost will appear here with their enquiry log and reason.</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/50 text-left text-slate-600">
                        <th className="px-4 py-3 font-medium">Lead</th>
                        <th className="px-4 py-3 font-medium">Company</th>
                        <th className="px-4 py-3 font-medium">Date lost</th>
                        <th className="px-4 py-3 font-medium">Reason (from enquiry log)</th>
                        <th className="px-4 py-3 font-medium w-24"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {lostLeads.map((lead) => (
                        <tr
                          key={lead.id}
                          className="border-b border-slate-100 hover:bg-slate-50/50"
                        >
                          <td className="px-4 py-3">
                            <span className="font-medium text-blue-600">
                              {lead.series ? `${lead.series} – ` : ''}{leadDisplayName(lead)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-700">{leadDisplayCompany(lead) || '—'}</td>
                          <td className="px-4 py-3 text-slate-500">
                            {lead.updated_at ? new Date(lead.updated_at).toLocaleDateString(undefined, { dateStyle: 'short' }) : '—'}
                          </td>
                          <td className="px-4 py-3 text-slate-700 max-w-md">
                            <span className="line-clamp-2" title={lead.lost_reason ?? undefined}>
                              {lead.lost_reason ?? '—'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <Tooltip content="View lead & enquiry log">
                              <Button
                                variant="ghost"
                                size="xs"
                                className="w-8 h-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-transparent transition-colors"
                                onClick={() => navigate(`/leads/${lead.id}/edit?view=1`)}
                              >
                                <FileText size={16} />
                              </Button>
                            </Tooltip>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="border-t border-slate-200 px-4 py-3">
                  <Pagination
                    page={lostLeadsPage}
                    pageSize={DEFAULT_PAGE_SIZE}
                    total={lostLeadsTotal}
                    totalPages={Math.max(1, Math.ceil(lostLeadsTotal / DEFAULT_PAGE_SIZE))}
                    onPageChange={setLostLeadsPage}
                    onPageSizeChange={() => {}}
                    pageSizeOptions={PAGE_SIZE_OPTIONS}
                  />
                </div>
              </>
            )}
          </Card>
        ) : (
          <Card noPadding contentClassName="py-0" className="overflow-hidden">
            {loading ? (
              <div className="py-12 text-center text-slate-500">Loading orders...</div>
            ) : displayOrders.length === 0 ? (
              <div className="py-24 text-center">
                <p className="text-slate-900 font-semibold">No orders found</p>
                <p className="text-slate-500 text-sm mt-2">
                  Create an order from a won lead, or adjust filters.
                </p>
                <Button className="mt-4" size="sm" onClick={() => navigate('/orders/new')} leftIcon={<Plus size={14} />}>
                  New Order
                </Button>
              </div>
            ) : (
              <>
                <DataTable
                  bordered={false}
                  data={displayOrders}
                  columns={columns}
                  rowKey={(o) => String(o.id)}
                  onRowClick={(o) => setViewOrder(o)}
                  dense={true}
                  showVerticalLines={true}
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
        )}
      </div>

      <ConfirmModal isOpen={deleteOrderId !== null} onClose={() => setDeleteOrderId(null)} onConfirm={confirmDeleteOrder} title="Delete order?" message={(() => {
        const v = orders.find((o) => o.id === deleteOrderId)?.order_value;
        return v ? `This order will be permanently removed, and its value (₹${Number(v).toLocaleString('en-IN')}) will be taken off the target. This action cannot be undone.` : 'This order will be permanently removed. This action cannot be undone.';
      })()} confirmLabel="Delete" variant="danger" />
      <OrderDrawer order={viewOrder} onClose={() => setViewOrder(null)} onOpen={(id) => navigate(`/orders/${id}`)} />
    </PageLayout>
  );
};

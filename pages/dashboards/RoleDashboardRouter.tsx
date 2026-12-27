import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import { useRoleDashboardSummary } from './useRoleDashboardSummary';
import { EmployeeDashboard } from './EmployeeDashboard';
import { RegionHeadDashboard } from './RegionHeadDashboard';
import { DomainHeadDashboard } from './DomainHeadDashboard';
import { SuperAdminDashboard } from './SuperAdminDashboard';
import { DashboardSkeleton } from '../../components/dashboard/DashboardSkeleton';
import type { DashboardRole, RoleDashboardSummary } from '../../lib/marketing-api';

// Flip to true when the new role dashboards are ready to go live for everyone.
// While false, every user (including Super Admin) sees the "in development" screen
// below instead — these files are being pushed to production ahead of the feature
// itself being finished, so this keeps it invisible until it's actually ready.
const DASHBOARD_LIVE = true;

function renderDashboard(role: DashboardRole, data: RoleDashboardSummary, onRefresh: () => void) {
  switch (role) {
    case 'super_admin':
      return <SuperAdminDashboard data={data} onRefresh={onRefresh} />;
    case 'domain_head':
      return <DomainHeadDashboard data={data} onRefresh={onRefresh} />;
    case 'region_head':
      return <RegionHeadDashboard data={data} onRefresh={onRefresh} />;
    case 'employee':
    default:
      return <EmployeeDashboard data={data} onRefresh={onRefresh} />;
  }
}

const RoleDashboardRouterLive: React.FC = () => {
  const { data, loading, error, refresh } = useRoleDashboardSummary();

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3 text-slate-400">
        <ShieldAlert size={28} />
        <p className="text-sm font-medium">{error || 'Could not load dashboard'}</p>
        <button
          type="button"
          onClick={refresh}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:border-slate-300"
        >
          <RefreshCw size={13} /> Try again
        </button>
      </div>
    );
  }

  return renderDashboard(data.dashboard_role, data, refresh);
};

export const RoleDashboardRouter: React.FC = () => {
  if (!DASHBOARD_LIVE) {
    return <div className="text-sm text-slate-400">Dashboard is in development</div>;
  }
  return <RoleDashboardRouterLive />;
};

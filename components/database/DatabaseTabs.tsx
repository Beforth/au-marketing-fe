import React from 'react';
import { NavLink } from 'react-router-dom';
import { Building2, IdCard, UserCircle, Users } from 'lucide-react';
import { cn } from '../../lib/utils';

const TABS = [
  { path: '/database/organizations', label: 'Organizations', icon: Building2 },
  { path: '/database/customers', label: 'Customers', icon: Users },
  { path: '/database/contacts', label: 'Contacts', icon: UserCircle },
  { path: '/database/visiting-card-contacts', label: 'Visiting Cards', icon: IdCard },
];

/** The four Database pages, as a befui-style segmented switch. */
export const DatabaseTabs: React.FC = () => (
  <nav className="inline-flex h-9 max-w-full gap-0.5 overflow-x-auto rounded-bf-lg border border-slate-200 bg-bf-secondary p-0.5">
    {TABS.map((tab) => (
      <NavLink
        key={tab.path}
        to={tab.path}
        className={({ isActive }) =>
          cn(
            'inline-flex items-center gap-1.5 whitespace-nowrap rounded-bf-md px-3 text-[13px] font-medium transition-colors',
            isActive ? 'bg-bf-background text-bf-primary shadow-bf-sm' : 'text-bf-muted-foreground hover:text-bf-foreground'
          )
        }
      >
        <tab.icon size={14} />
        {tab.label}
      </NavLink>
    ))}
  </nav>
);

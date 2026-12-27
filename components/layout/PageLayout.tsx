
import React from 'react';
import { useLocation } from 'react-router-dom';
import { ClipboardCheck, Hash, ListTodo, Users } from 'lucide-react';
import { Breadcrumb, BreadcrumbItem } from '../ui/Breadcrumb';
import { SIDEBAR_LINKS, SECONDARY_LINKS, SERVICE_LINKS } from '../../constants';

// The heading tile takes its icon and colour from the menu entry of the page (longest matching link), as in HRMS.
const TONES: [string, string][] = [
    ['/service', 'bg-success/10 text-success'],
    ['/events', 'bg-violet-500/15 text-violet-600'],
    ['/my-team', 'bg-violet-500/15 text-violet-600'],
    ['/reports', 'bg-cyan-500/15 text-cyan-600'],
    ['/daily-service-reports', 'bg-warning/15 text-warning'],
    ['/my-todo', 'bg-warning/15 text-warning'],
    ['/roles', 'bg-info/10 text-info'],
    ['/numbering-series', 'bg-info/10 text-info'],
    ['/settings', 'bg-pink-500/15 text-pink-600'],
    ['/support', 'bg-pink-500/15 text-pink-600'],
];

interface PageLayoutProps {
    title: string;
    description?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
    breadcrumbs?: BreadcrumbItem[];
}

// Pages listed inside a menu group (no entry of their own in constants).
const GROUP_PAGES = [
    { href: '/daily-service-reports', icon: ClipboardCheck },
    { href: '/my-todo', icon: ListTodo },
    { href: '/roles', icon: Users },
    { href: '/numbering-series', icon: Hash },
];

export const PageLayout: React.FC<PageLayoutProps> = ({
    title,
    description,
    actions,
    children,
    className = "",
    breadcrumbs
}) => {
    const { pathname } = useLocation();
    const under = (href: string) => href !== '/' && (pathname === href || pathname.startsWith(`${href}/`));
    const Icon = [...SIDEBAR_LINKS, ...SERVICE_LINKS, ...SECONDARY_LINKS, ...GROUP_PAGES]
        .filter((l) => under(l.href))
        .sort((a, b) => b.href.length - a.href.length)[0]?.icon;
    const tone = TONES.find(([href]) => under(href))?.[1] ?? 'bg-primary-soft text-primary';
    return (
        <div
            className={`w-full animate-in fade-in flex flex-col gap-2 ${className}`}
        >
            {breadcrumbs && breadcrumbs.length > 0 && (
                <Breadcrumb items={breadcrumbs} />
            )}
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
                <div className="flex items-center gap-3 min-w-0">
                    {Icon && (
                        <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`} aria-hidden="true">
                            <Icon size={20} />
                        </span>
                    )}
                    <div className="min-w-0">
                        <h1 className="text-xl font-semibold text-foreground truncate">{title}</h1>
                        {description && (
                            <p className="text-[13px] text-muted-foreground">{description}</p>
                        )}
                    </div>
                </div>
                {actions && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {actions}
                    </div>
                )}
            </div>

            {children}
        </div>
    );
};

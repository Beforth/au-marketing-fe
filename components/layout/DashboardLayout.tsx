
import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../ui/Sidebar';
import Navbar from '../ui/Navbar';
import { useApp } from '../../App';
import { Toast } from '../ui/Toast';
import { usePresence } from '../../hooks/usePresence';

/** Menu open or icon rail, remembered; starts as the rail on screens under 1440px. Below 1024px it is a slide-over. */
function useMenu() {
  const [saved, setSaved] = useState(() => {
    try { const v = localStorage.getItem('sidebar-collapsed'); if (v !== null) return v === '1'; } catch { /* private mode */ }
    return window.innerWidth < 1440;
  });
  const [desktop, setDesktop] = useState(() => window.matchMedia?.('(min-width: 1024px)').matches ?? true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    const m = window.matchMedia?.('(min-width: 1024px)');
    if (!m) return;
    const on = () => setDesktop(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  useEffect(() => setMobileOpen(false), [pathname]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') setMobileOpen(false); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
  const setCollapsed = (v: boolean) => {
    setSaved(v);
    try { localStorage.setItem('sidebar-collapsed', v ? '1' : '0'); } catch { /* private mode */ }
  };
  return {
    collapsed: desktop && saved,
    expand: () => setCollapsed(false),
    mobileOpen: !desktop && mobileOpen,
    closeMobile: () => setMobileOpen(false),
    toggle: () => (desktop ? setCollapsed(!saved) : setMobileOpen(o => !o)),
  };
}

export const DashboardLayout: React.FC = () => {
  const { toast, onCloseToast } = useApp();
  usePresence();
  const menu = useMenu();

  return (
    <div
      className={`min-h-screen flex bg-paper font-sans selection:bg-blue-600 selection:text-white ${menu.collapsed ? '[--side:4.5rem]' : '[--side:16.75rem]'}`}
    >
      {menu.mobileOpen && <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]" onClick={menu.closeMobile} aria-hidden="true" />}
      <Sidebar collapsed={menu.collapsed} onExpand={menu.expand} mobileOpen={menu.mobileOpen} />

      <main className="flex-1 flex flex-col min-h-screen min-w-0 bg-paper">
        <Navbar onToggleMenu={menu.toggle} />

        <div className="lg:ml-[var(--side)] flex-1 min-w-0 overflow-x-auto px-[var(--ui-padding)] pt-[1.5625rem] pb-[0.625rem] relative">
          {/* Subtle grid pattern for active work look */}
          <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] opacity-30 pointer-events-none -z-10" />
          
          <Outlet />
        </div>
      </main>

    </div>
  );
};

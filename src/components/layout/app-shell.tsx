'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  Activity, Award, Bell, BookOpen, Bus, CalendarDays, CalendarCheck, ChartNoAxesCombined,
  ChevronDown, ClipboardList, CreditCard, FileText, GraduationCap, LayoutDashboard,
  Library, Menu, MessageSquare, Package, PanelLeftClose, Search, Settings, ShieldCheck,
  Users, Wallet, X, BriefcaseBusiness, Receipt, Megaphone, UserRound, Building2,
} from 'lucide-react';

const groups = [
  { label: 'OVERVIEW', links: [{ label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard }] },
  { label: 'SCHOOL MANAGEMENT', links: [
    { label: 'Admissions', href: '/admissions', icon: ClipboardList },
    { label: 'Students', href: '/students', icon: GraduationCap },
    { label: 'Parents', href: '/parents', icon: Users },
    { label: 'Teachers & Staff', href: '/staff', icon: BriefcaseBusiness },
    { label: 'Classes & Sections', href: '/academics/classes', icon: Building2 },
  ]},
  { label: 'ACADEMICS', links: [
    { label: 'Attendance', href: '/attendance', icon: CalendarCheck },
    { label: 'Timetable', href: '/timetable', icon: CalendarDays },
    { label: 'Homework', href: '/homework', icon: BookOpen },
    { label: 'Examinations', href: '/examinations', icon: FileText },
    { label: 'Results', href: '/results', icon: Award },
  ]},
  { label: 'FINANCE', links: [
    { label: 'Fee Management', href: '/fees', icon: Wallet },
    { label: 'Expenses', href: '/expenses', icon: Receipt },
  ]},
  { label: 'OPERATIONS', links: [
    { label: 'Library', href: '/library', icon: Library },
    { label: 'Transport', href: '/transport', icon: Bus },
    { label: 'Inventory', href: '/inventory', icon: Package },
    { label: 'Visitors', href: '/visitors', icon: UserRound },
    { label: 'HR & Payroll', href: '/hr', icon: CreditCard },
  ]},
  { label: 'COMMUNICATION', links: [
    { label: 'Announcements', href: '/communication', icon: Megaphone },
    { label: 'Messages', href: '/messages', icon: MessageSquare },
  ]},
  { label: 'INSIGHTS', links: [
    { label: 'Reports', href: '/reports', icon: ChartNoAxesCombined },
    { label: 'Certificates', href: '/certificates', icon: ShieldCheck },
  ]},
];

function titleFromPath(path: string) {
  const item = groups.flatMap((group) => group.links).find((link) => link.href === path);
  if (item) return item.label;
  return path.split('/').filter(Boolean).map((part) => part.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())).join(' / ');
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');

  return (
    <div className="app-shell">
      <div className={'mobile-overlay ' + (mobileOpen ? 'show' : '')} onClick={() => setMobileOpen(false)} />
      <aside className={'sidebar ' + (collapsed ? 'collapsed ' : '') + (mobileOpen ? 'mobile-open' : '')}>
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={21} /></div>
          <div className="brand-copy"><div className="brand-name">CRESCENT ERP</div><span className="brand-sub">SCHOOL MANAGEMENT</span></div>
        </div>
        <nav className="nav-scroll">
          {groups.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.links.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'));
                return (
                  <Link key={item.href} href={item.href} title={collapsed ? item.label : undefined}
                    className={'nav-link ' + (active ? 'active' : '')} onClick={() => setMobileOpen(false)}>
                    <Icon size={17} strokeWidth={1.8} /><span className="nav-text">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="school-avatar"><GraduationCap size={18} /></div>
          <div className="sidebar-footer-copy"><div style={{fontSize: '11px', fontWeight: 700, color: 'white'}}>Crescent Public School</div><div style={{fontSize: '9px', color: '#9fb2d2', marginTop: 3}}>Ranchi, Jharkhand</div></div>
        </div>
      </aside>

      <main className={'main-area ' + (collapsed ? 'expanded' : '')}>
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button" aria-label="Toggle navigation" onClick={() => {
              if (window.innerWidth <= 760) setMobileOpen(true);
              else setCollapsed(!collapsed);
            }}>
              {collapsed ? <Menu size={17} /> : <PanelLeftClose size={17} />}
            </button>
            <div>
              <div style={{fontSize: '12px', fontWeight: 700}}>{titleFromPath(pathname)}</div>
              <div style={{fontSize: '10px', color: '#929daf', marginTop: 3}}>School Management / {titleFromPath(pathname)}</div>
            </div>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={15} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search anything..." aria-label="Search" />
              {search && <button aria-label="Clear search" onClick={() => setSearch('')}><X size={13}/></button>}
            </label>
            <select className="session-select" defaultValue="2026-27" aria-label="Academic session">
              <option value="2026-27">2026–2027</option><option value="2025-26">2025–2026</option>
            </select>
            <Link className="icon-button" href="/messages" aria-label="Notifications"><Bell size={16}/></Link>
            <div className="profile">
              <div className="profile-avatar">AS</div>
              <div className="profile-copy"><div className="profile-name">Ananya Sharma</div><div className="profile-role">School Administrator</div></div>
              <ChevronDown size={13} color="#8b97a8"/>
            </div>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTenant } from '@/lib/tenant-context';
import { 
  LayoutDashboard, Users, UserPlus, Briefcase, CheckSquare, Flag, FileText, CreditCard, FolderGit2, BarChart3, ShieldCheck, Settings, Globe, Shield, UserCheck, MessageSquare
} from 'lucide-react';
import { clsx } from 'clsx';
import { Badge } from '../ui/Badge';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { activeTenant, activeUser } = useTenant();

  const role = activeUser.role;

  // Build Navigation Items according to active Role
  const navItems = [
    // Dashboard (All roles)
    {
      title: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      roles: ['super_admin', 'company_admin', 'project_manager', 'employee', 'client'],
    },
    // Super Admin specific
    {
      title: 'Organizations',
      href: '/organizations',
      icon: Globe,
      roles: ['super_admin'],
      badge: 'Multi-Tenant',
    },
    {
      title: 'Subscriptions',
      href: '/subscriptions',
      icon: CreditCard,
      roles: ['super_admin'],
    },
    // Client Management & Onboarding
    {
      title: 'Clients',
      href: '/clients',
      icon: Users,
      roles: ['company_admin', 'project_manager'],
    },
    {
      title: 'Client Onboarding',
      href: '/onboarding',
      icon: UserPlus,
      roles: ['company_admin'],
      badge: 'Workflow',
    },
    // Projects & Execution
    {
      title: 'Projects',
      href: '/projects',
      icon: Briefcase,
      roles: ['company_admin', 'project_manager', 'employee', 'client'],
    },
    {
      title: 'Tasks & Kanban',
      href: '/tasks',
      icon: CheckSquare,
      roles: ['company_admin', 'project_manager', 'employee'],
    },
    {
      title: 'Milestones',
      href: '/milestones',
      icon: Flag,
      roles: ['company_admin', 'project_manager', 'employee', 'client'],
    },
    // Finance & Invoicing
    {
      title: 'Invoices (GST)',
      href: '/invoices',
      icon: FileText,
      roles: ['company_admin', 'project_manager', 'client'],
    },
    {
      title: 'Payments',
      href: '/payments',
      icon: CreditCard,
      roles: ['company_admin', 'client'],
    },
    // Documents & Storage
    {
      title: 'Documents',
      href: '/documents',
      icon: FolderGit2,
      roles: ['company_admin', 'project_manager', 'employee', 'client'],
    },
    // Reports & Analytics
    {
      title: 'Report Center',
      href: '/reports',
      icon: BarChart3,
      roles: ['super_admin', 'company_admin', 'project_manager', 'client'],
    },
    // Audit & Security
    {
      title: 'Audit Logs',
      href: '/audit-logs',
      icon: ShieldCheck,
      roles: ['super_admin', 'company_admin'],
    },
    // Settings
    {
      title: 'Settings',
      href: '/settings',
      icon: Settings,
      roles: ['super_admin', 'company_admin'],
    },
  ].filter(item => item.roles.includes(role));

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen shrink-0 border-r border-slate-800 sticky top-0">
      {/* Brand Header */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-500 to-indigo-500 flex items-center justify-center text-white font-bold shadow-md shadow-brand-500/20">
            E
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm text-slate-100 tracking-tight leading-tight">NexusERP</span>
            <span className="text-[10px] text-brand-400 font-semibold tracking-wider uppercase">SaaS Enterprise</span>
          </div>
        </Link>
      </div>

      {/* Tenant Indicator Badge */}
      <div className="p-4 mx-3 my-3 bg-slate-850/80 border border-slate-800 rounded-xl flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-brand-400 font-bold text-xs shrink-0">
          {activeTenant ? activeTenant.name[0] : 'S'}
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="text-xs font-semibold text-slate-200 truncate">
            {role === 'super_admin' ? 'Super Admin Mode' : activeTenant?.name}
          </span>
          <span className="text-[10px] text-slate-400 truncate capitalize">
            {role.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">
          Main Navigation
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all group',
                isActive
                  ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/30 font-semibold'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80'
              )}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={clsx('w-4 h-4 transition-colors', isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200')} />
                <span>{item.title}</span>
              </div>
              {item.badge && (
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-300 font-semibold">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Client Portal Footer Banner if role is Client */}
      {role === 'client' && (
        <div className="p-3 m-3 bg-emerald-950/40 border border-emerald-800/50 rounded-xl text-xs text-emerald-300">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-200 mb-1">
            <Shield className="w-3.5 h-3.5" />
            Client Portal Secured
          </div>
          <p className="text-[10px] opacity-80">Isolated access to your assigned projects, milestones, invoices & files.</p>
        </div>
      )}

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800 text-[10px] text-slate-500 flex items-center justify-between">
        <span>v1.0.0 Enterprise</span>
        <span className="flex items-center gap-1 text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Tenant Isolated
        </span>
      </div>
    </aside>
  );
};

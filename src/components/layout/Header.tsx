'use client';

import React, { useState } from 'react';
import { useTenant } from '@/lib/tenant-context';
import { 
  Building2, UserCheck, Bell, ChevronDown, ShieldAlert, Sparkles, LogOut, Check, Search
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { erpStore } from '@/lib/db';

export const Header: React.FC = () => {
  const { activeTenant, activeUser, allUsers, allTenants, switchUser, switchTenant } = useTenant();
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const notifications = activeTenant ? erpStore.getNotifications(activeTenant.id, activeUser.id) : [];
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const roleLabels: Record<string, { label: string; badge: 'blue' | 'purple' | 'amber' | 'green' | 'rose' }> = {
    super_admin: { label: 'Platform Super Admin', badge: 'rose' },
    company_admin: { label: 'Company Admin (COO)', badge: 'purple' },
    project_manager: { label: 'Project Manager', badge: 'blue' },
    employee: { label: 'Team Member', badge: 'amber' },
    client: { label: 'Client Portal Contact', badge: 'green' },
  };

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between sticky top-0 z-40 shadow-xs">
      {/* Search & Breadcrumb context */}
      <div className="flex items-center gap-4 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search clients, projects, invoices, documents... (Ctrl+K)"
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
          />
        </div>
      </div>

      {/* Right Controls: Demo Role & Tenant Switcher, Notifications, User Profile */}
      <div className="flex items-center gap-3">
        {/* Interactive Demo Mode Banner & Switcher Button */}
        <div className="relative">
          <button
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 text-xs bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white rounded-lg font-medium shadow-sm transition-all border border-brand-400/30"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>Demo Switcher:</span>
            <span className="font-semibold underline decoration-amber-300 underline-offset-2">{activeUser.fullName}</span>
            <span className="opacity-80">({roleLabels[activeUser.role]?.label})</span>
            <ChevronDown className="w-3.5 h-3.5 ml-0.5 opacity-80" />
          </button>

          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-3 animate-in fade-in zoom-in-95 duration-150">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 px-2">
                Switch Demo Persona / Role
              </div>
              <div className="space-y-1">
                {allUsers.map((u) => {
                  const isSelected = u.id === activeUser.id;
                  const tenantName = allTenants.find(t => t.id === u.tenantId)?.name || 'Global Platform';
                  return (
                    <button
                      key={u.id}
                      onClick={() => {
                        switchUser(u.id);
                        setShowRoleDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                        isSelected 
                          ? 'bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 font-semibold border border-brand-200 dark:border-brand-800' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="flex items-center gap-1.5">
                          {u.fullName}
                          {isSelected && <Check className="w-3 h-3 text-brand-600 dark:text-brand-400" />}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                          {roleLabels[u.role]?.label} • {tenantName}
                        </span>
                      </div>
                      <Badge variant={roleLabels[u.role]?.badge || 'slate'} size="sm" dot={false}>
                        {u.role.replace('_', ' ')}
                      </Badge>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 mt-3 pt-2">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 px-2">
                  Switch Active Tenant
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {allTenants.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        switchTenant(t.id);
                        setShowRoleDropdown(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-md text-[11px] font-medium border text-left truncate transition-colors ${
                        activeTenant?.id === t.id
                          ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full animate-ping" />
            )}
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full" />
            )}
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 mb-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">Notifications</span>
                <span className="text-[10px] bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-300 px-1.5 py-0.5 rounded font-medium">
                  {unreadCount} unread
                </span>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">No notifications</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => erpStore.markNotificationAsRead(n.id)}
                      className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs transition-colors cursor-pointer"
                    >
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{n.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{n.message}</div>
                      <div className="text-[9px] text-slate-400 mt-1">Just now</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
            {activeUser.fullName.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight">{activeUser.fullName}</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight truncate max-w-[120px]">
              {activeTenant?.name || 'Super Admin'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

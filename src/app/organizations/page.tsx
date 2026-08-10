'use client';

import React from 'react';
import { useTenant } from '@/lib/tenant-context';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Globe, Plus, Building2, Shield } from 'lucide-react';

export default function OrganizationsPage() {
  const { allTenants, activeUser } = useTenant();

  if (activeUser.role !== 'super_admin') {
    return (
      <div className="p-8 text-center space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">403 Access Forbidden</h2>
        <p className="text-xs text-slate-500">Super Admin privileges required to manage multi-tenant SaaS organizations.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">SaaS Multi-Tenant Organizations</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage provisioned organizations, subscription tiers, user limits, and tenant isolation status.
          </p>
        </div>
        <Button variant="primary" size="sm" icon={<Plus className="w-4 h-4" />}>
          Provision Tenant
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allTenants.map(t => (
          <Card key={t.id} hoverEffect className="p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-100 dark:bg-brand-950 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center text-lg">
                  {t.name[0]}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{t.name}</h3>
                  <p className="text-xs text-slate-500 font-mono">Slug: {t.slug}</p>
                </div>
              </div>
              <Badge variant="green" size="sm">{t.status}</Badge>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl grid grid-cols-2 gap-2 text-xs border border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Subscription Plan</span>
                <span className="font-bold text-brand-600 dark:text-brand-400 capitalize">{t.subscriptionPlan}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Max User Limit</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{t.maxUsers} Users</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">GSTIN Registration</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">{t.gstin || '27AAACD1234E1Z5'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">State Code</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{t.stateCode || '27'} (Maharashtra)</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

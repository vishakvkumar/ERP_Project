'use client';

import React from 'react';
import { useTenant } from '@/lib/tenant-context';
import { erpStore } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Button } from '@/components/ui/Button';
import { Flag, CheckCircle2, Clock, Eye, EyeOff, ShieldCheck, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function MilestonesPage() {
  const { activeTenant, activeUser } = useTenant();
  const tenantId = activeTenant?.id || 'tenant-demo';

  const milestones = erpStore.getMilestones(tenantId, undefined, activeUser.role);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Project Milestones & Deliverables</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track phase completion, review client-visible deliverables, and process milestone approvals.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {milestones.map((milestone) => (
          <Card key={milestone.id} hoverEffect className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{milestone.title}</h3>
                  <Badge variant={milestone.status === 'completed' ? 'green' : milestone.status === 'delayed' ? 'rose' : 'blue'}>
                    {milestone.status.replace('_', ' ')}
                  </Badge>
                  {milestone.isClientVisible ? (
                    <span className="text-[10px] px-1.5 py-0.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 rounded font-medium flex items-center gap-1">
                      <Eye className="w-3 h-3" /> Client Visible
                    </span>
                  ) : (
                    <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-medium flex items-center gap-1">
                      <EyeOff className="w-3 h-3" /> Internal Only
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">{milestone.description}</p>
              </div>

              <div className="flex items-center gap-4 text-xs shrink-0">
                <div className="text-right">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">Due {milestone.dueDate}</div>
                  <div className="text-[10px] text-slate-400">Approval: <span className="capitalize font-medium">{milestone.approvalStatus}</span></div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-2 border border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex justify-between font-medium text-slate-600 dark:text-slate-400">
                <span>Deliverables: {milestone.deliverablesSummary || 'Architecture spec, code repositories'}</span>
                <span>{milestone.completionPercentage}% Complete</span>
              </div>
              <ProgressBar value={milestone.completionPercentage} color={milestone.status === 'delayed' ? 'rose' : 'emerald'} size="md" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

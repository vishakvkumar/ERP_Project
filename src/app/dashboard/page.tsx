'use client';

import React from 'react';
import Link from 'next/link';
import { useTenant } from '@/lib/tenant-context';
import { erpStore } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Button } from '@/components/ui/Button';
import { 
  Users, UserPlus, Briefcase, FileText, DollarSign, TrendingUp, AlertTriangle, CheckCircle2, Clock, ArrowUpRight, Plus, ShieldCheck, Sparkles, Building2, ChevronRight, FileCheck, Layers
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell 
} from 'recharts';

export default function DashboardPage() {
  const { activeTenant, activeUser } = useTenant();
  const role = activeUser.role;

  const tenantId = activeTenant?.id || 'tenant-demo';
  const clients = erpStore.getClients(tenantId, role, activeUser.clientId);
  const projects = erpStore.getProjects(tenantId, role, activeUser.id, activeUser.clientId);
  const tasks = erpStore.getTasks(tenantId);
  const invoices = erpStore.getInvoices(tenantId, role, activeUser.clientId);
  const milestones = erpStore.getMilestones(tenantId, undefined, role);
  const auditLogs = erpStore.getAuditLogs(tenantId, role);

  // Financial KPI calculations
  const totalInvoiced = invoices.reduce((acc, inv) => acc + inv.totalAmount, 0);
  const paidAmount = invoices.filter(inv => inv.status === 'paid').reduce((acc, inv) => acc + inv.totalAmount, 0);
  const outstandingAmount = totalInvoiced - paidAmount;
  const overdueInvoicesCount = invoices.filter(inv => inv.status === 'overdue' || (inv.status === 'sent' && new Date(inv.dueDate) < new Date())).length;

  const activeProjectsCount = projects.filter(p => p.status === 'in_progress').length;
  const atRiskProjectsCount = projects.filter(p => p.status === 'at_risk' || p.status === 'on_hold').length;

  // Chart data
  const financialChartData = [
    { month: 'Apr', invoiced: 450000, collected: 450000 },
    { month: 'May', invoiced: 590000, collected: 590000 },
    { month: 'Jun', invoiced: 350000, collected: 300000 },
    { month: 'Jul', invoiced: 720000, collected: 650000 },
    { month: 'Aug', invoiced: 684400, collected: 0 },
  ];

  const taskStatusPieData = [
    { name: 'Completed', value: tasks.filter(t => t.status === 'completed').length, color: '#10b981' },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'in_progress').length, color: '#3b82f6' },
    { name: 'Blocked', value: tasks.filter(t => t.status === 'blocked').length, color: '#f43f5e' },
    { name: 'Review', value: tasks.filter(t => t.status === 'review').length, color: '#8b5cf6' },
    { name: 'To Do', value: tasks.filter(t => t.status === 'todo').length, color: '#64748b' },
  ];

  // Render Client Portal View
  if (role === 'client') {
    const clientRecord = clients.find(c => c.id === activeUser.clientId);
    return (
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 border border-brand-800/40 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-semibold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" /> Client Portal Secured
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Welcome, {activeUser.fullName}</h1>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Track project progress, review milestones, download invoices, and access project deliverables for {clientRecord?.companyName}.
            </p>
          </div>
          <Link href="/projects">
            <Button variant="primary" icon={<Briefcase className="w-4 h-4" />}>
              View Active Projects
            </Button>
          </Link>
        </div>

        {/* Client KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-l-4 border-l-brand-500">
            <div className="text-xs text-slate-500 font-medium">Active Projects</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">{projects.length}</div>
            <div className="text-[11px] text-slate-400 mt-1">In Execution</div>
          </Card>
          <Card className="border-l-4 border-l-purple-500">
            <div className="text-xs text-slate-500 font-medium">Overall Progress</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">72%</div>
            <div className="mt-2">
              <ProgressBar value={72} color="purple" size="sm" />
            </div>
          </Card>
          <Card className="border-l-4 border-l-emerald-500">
            <div className="text-xs text-slate-500 font-medium">Milestones Completed</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              {milestones.filter(m => m.status === 'completed').length} / {milestones.length}
            </div>
            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium">Delivered on schedule</div>
          </Card>
          <Card className="border-l-4 border-l-amber-500">
            <div className="text-xs text-slate-500 font-medium">Outstanding Invoices</div>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
              ₹{(invoices.find(i => i.status === 'sent')?.totalAmount || 0).toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">Due for payment</div>
          </Card>
        </div>

        {/* Client Active Projects & Milestones */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-brand-500" /> My Projects
              </h3>
              <Link href="/projects" className="text-xs text-brand-600 dark:text-brand-400 hover:underline font-medium flex items-center gap-1">
                All Projects <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-4">
              {projects.map((proj) => (
                <div key={proj.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{proj.name}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{proj.description}</p>
                    </div>
                    <Badge variant={proj.status === 'in_progress' ? 'blue' : proj.status === 'at_risk' ? 'rose' : 'green'}>
                      {proj.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>Timeline: {proj.startDate} to {proj.expectedEndDate}</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">72% Completed</span>
                    </div>
                    <ProgressBar value={72} color={proj.status === 'at_risk' ? 'rose' : 'blue'} size="md" />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Pending Action Items */}
          <Card className="space-y-4">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" /> Pending Approvals & Actions
              </h3>
            </div>
            <div className="space-y-3">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-xs space-y-1">
                <div className="font-semibold text-amber-800 dark:text-amber-300">Review Invoice INV-2026-002</div>
                <div className="text-amber-700 dark:text-amber-400">Amount: ₹6,84,400 (Telehealth App Sprint 1)</div>
                <Link href="/invoices" className="inline-block pt-1 text-amber-900 dark:text-amber-200 font-semibold underline">
                  View & Pay Invoice →
                </Link>
              </div>
              <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 rounded-xl text-xs space-y-1">
                <div className="font-semibold text-blue-800 dark:text-blue-300">Milestone Deliverable Pending Approval</div>
                <div className="text-blue-700 dark:text-blue-400">Phase 2: Core Portal Modules (72% complete)</div>
                <Link href="/milestones" className="inline-block pt-1 text-blue-900 dark:text-blue-200 font-semibold underline">
                  Review Deliverables →
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Company Admin / Super Admin / Project Manager Overview
  return (
    <div className="space-y-6">
      {/* Top Header Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            {role === 'super_admin' ? 'Global SaaS Platform Dashboard' : `${activeTenant?.name} — Executive Dashboard`}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time business performance, project velocity, multi-tenant financial telemetry, and active operations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/clients">
            <Button variant="outline" size="sm" icon={<UserPlus className="w-3.5 h-3.5" />}>
              Add Client
            </Button>
          </Link>
          <Link href="/projects">
            <Button variant="primary" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>
              Create Project
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card hoverEffect className="relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Clients</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">{clients.length}</span>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +2 this mo
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Active: {clients.filter(c => c.status === 'active').length}</span>
            <span className="text-amber-600 font-medium">Onboarding: {clients.filter(c => c.status === 'pending_approval' || c.status === 'onboarding').length}</span>
          </div>
        </Card>

        <Card hoverEffect className="relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active Projects</span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">{projects.length}</span>
            {atRiskProjectsCount > 0 && (
              <span className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold flex items-center">
                <AlertTriangle className="w-3 h-3 mr-0.5" /> {atRiskProjectsCount} at risk
              </span>
            )}
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
            <span>In Progress: {activeProjectsCount}</span>
            <span>Planning: {projects.filter(p => p.status === 'planning').length}</span>
          </div>
        </Card>

        <Card hoverEffect className="relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Invoiced</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              ₹{totalInvoiced.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
            <span className="text-emerald-600 font-semibold">Collected: ₹{paidAmount.toLocaleString('en-IN')}</span>
          </div>
        </Card>

        <Card hoverEffect className="relative overflow-hidden border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Outstanding Receivable</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              ₹{outstandingAmount.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Pending Invoices: {invoices.filter(i => i.status !== 'paid').length}</span>
            {overdueInvoicesCount > 0 && (
              <span className="text-rose-600 font-semibold">{overdueInvoicesCount} Overdue</span>
            )}
          </div>
        </Card>
      </div>

      {/* Analytics Charts & Project Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue & Collections Bar Chart */}
        <Card className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Financial Telemetry — Invoices vs Cash Collections</h3>
              <p className="text-xs text-slate-500">Monthly billing velocity with GST taxes inclusive</p>
            </div>
            <Badge variant="blue">FY 2026-27</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financialChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip 
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Amount']}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="invoiced" name="Invoiced Amount" fill="#026fc7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="collected" name="Cash Collected" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Task Velocity Pie Chart */}
        <Card className="space-y-4 flex flex-col justify-between">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Task Velocity & Status</h3>
            <p className="text-xs text-slate-500">Active tasks across all tenant projects</p>
          </div>
          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={taskStatusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {taskStatusPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
            {taskStatusPieData.map(item => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 dark:text-slate-400">{item.name}:</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Active Projects Table & Recent Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Projects Portfolio */}
        <Card className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-brand-500" /> Active Projects Portfolio
            </h3>
            <Link href="/projects" className="text-xs text-brand-600 hover:underline font-medium">
              View All ({projects.length}) →
            </Link>
          </div>
          <div className="space-y-3">
            {projects.map(proj => (
              <div key={proj.id} className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-slate-900 dark:text-slate-100">{proj.name}</span>
                    <Badge variant={proj.status === 'in_progress' ? 'blue' : proj.status === 'at_risk' ? 'rose' : 'amber'} size="sm">
                      {proj.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Client: <span className="font-medium text-slate-700 dark:text-slate-300">{proj.clientName}</span> • Model: <span className="capitalize">{proj.billingModel.replace('_', ' ')}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 sm:text-right">
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      ₹{proj.spent.toLocaleString('en-IN')} / ₹{proj.budget.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-slate-400">Budget Consumed</div>
                  </div>
                  <Link href={`/projects/${proj.id}`}>
                    <Button variant="outline" size="sm" className="px-2.5">
                      Details
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Real-time Audit Stream */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> Immutable Audit Stream
            </h3>
            <Link href="/audit-logs" className="text-xs text-brand-600 hover:underline">
              Logs →
            </Link>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {auditLogs.slice(0, 5).map(log => (
              <div key={log.id} className="p-2.5 bg-slate-50 dark:bg-slate-800/40 rounded-lg text-xs space-y-1 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-brand-600 dark:text-brand-400 text-[11px]">{log.action}</span>
                  <span className="text-[9px] text-slate-400">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="font-medium">{log.actorName}</span> on <span className="underline">{log.entity}</span>
                </div>
                {log.newValue && (
                  <div className="text-[10px] text-slate-400 font-mono truncate">{log.newValue}</div>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

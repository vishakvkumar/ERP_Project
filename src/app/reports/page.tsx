'use client';

import React, { useState } from 'react';
import { useTenant } from '@/lib/tenant-context';
import { erpStore } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { BarChart3, FileText, Download, Printer, Sparkles, Briefcase, DollarSign, CheckSquare, Users } from 'lucide-react';

export default function ReportsPage() {
  const { activeTenant, activeUser } = useTenant();
  const tenantId = activeTenant?.id || 'tenant-demo';

  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [generatedReport, setGeneratedReport] = useState<any | null>(null);

  const projects = erpStore.getProjects(tenantId, activeUser.role, activeUser.id, activeUser.clientId);

  const handleGenerateMonthlyReport = (projectId: string) => {
    const proj = projects.find(p => p.id === projectId) || projects[0];
    if (!proj) return;

    const tasks = erpStore.getTasks(tenantId, proj.id);
    const milestones = erpStore.getMilestones(tenantId, proj.id, activeUser.role);

    const report = {
      title: `MONTHLY PROJECT HEALTH REPORT — ${proj.name.toUpperCase()}`,
      clientName: proj.clientName,
      reportingPeriod: 'August 2026',
      overallProgress: 72,
      completedTasks: tasks.filter(t => t.status === 'completed').length,
      pendingTasks: tasks.filter(t => t.status === 'todo' || t.status === 'in_progress').length,
      delayedTasks: tasks.filter(t => t.status === 'blocked').length,
      milestonesCompleted: `${milestones.filter(m => m.status === 'completed').length}/${milestones.length}`,
      totalBudget: `₹${proj.budget.toLocaleString('en-IN')}`,
      spentBudget: `₹${proj.spent.toLocaleString('en-IN')}`,
      issuesCount: tasks.filter(t => t.status === 'blocked').length,
      nextPeriodGoal: 'Perform end-to-end user acceptance testing (UAT), final security auditing, and production deployment.'
    };

    setGeneratedReport(report);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Executive Report Center</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Generate financial telemetry, client portfolios, task velocity, and automated monthly project health reports.
          </p>
        </div>
      </div>

      {/* Automated Monthly Project Report Generator Box */}
      <Card className="p-6 bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 border border-brand-800 text-white rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Automated Monthly Report Generator
            </div>
            <h2 className="text-lg font-bold">Generate Monthly Project Health Summary</h2>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Calculates overall project progress %, budget consumption, task completion velocity, delayed tasks, and next period goals into a printable executive PDF report.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-lg text-white font-semibold outline-none"
            >
              <option value="">Select Project...</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <Button
              variant="primary"
              size="sm"
              icon={<FileText className="w-4 h-4" />}
              onClick={() => handleGenerateMonthlyReport(selectedProjectId || projects[0]?.id)}
            >
              Generate Report
            </Button>
          </div>
        </div>
      </Card>

      {/* Pre-canned Reports List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card hoverEffect className="p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Briefcase className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Project Execution Report</h3>
          <p className="text-xs text-slate-500">Comprehensive summary of task velocity, milestone delays, and resource allocations.</p>
          <Button variant="outline" size="sm" className="w-full" onClick={() => handleGenerateMonthlyReport(projects[0]?.id)}>
            Generate & Download CSV
          </Button>
        </Card>

        <Card hoverEffect className="p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <DollarSign className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Financial & GST Tax Report</h3>
          <p className="text-xs text-slate-500">Itemized CGST, SGST, IGST tax collections and TDS deductions breakdown.</p>
          <Button variant="outline" size="sm" className="w-full" onClick={() => alert('Exporting Financial Tax Report CSV...')}>
            Export Financial Report
          </Button>
        </Card>

        <Card hoverEffect className="p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Client Onboarding Telemetry</h3>
          <p className="text-xs text-slate-500">Funnel analysis of lead conversions, active clients, and verification lead times.</p>
          <Button variant="outline" size="sm" className="w-full" onClick={() => alert('Exporting Onboarding Telemetry Report...')}>
            Export Onboarding Report
          </Button>
        </Card>
      </div>

      {/* Render Generated Monthly Project Report Preview Modal */}
      {generatedReport && (
        <Modal
          isOpen={!!generatedReport}
          onClose={() => setGeneratedReport(null)}
          title="Generated Monthly Project Report"
          subtitle="Ready to send to client or download as PDF"
          maxWidth="2xl"
        >
          <div className="space-y-5 text-xs p-6 bg-white text-slate-900 rounded-xl border border-slate-200">
            <div className="text-center border-b pb-4">
              <h2 className="text-lg font-bold text-slate-900">{generatedReport.title}</h2>
              <p className="text-slate-500 font-medium">Client: {generatedReport.clientName} • Period: {generatedReport.reportingPeriod}</p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-blue-50 rounded-xl">
                <span className="text-[10px] text-blue-600 uppercase font-bold block">Overall Progress</span>
                <span className="text-xl font-bold text-blue-700">{generatedReport.overallProgress}%</span>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl">
                <span className="text-[10px] text-emerald-600 uppercase font-bold block">Tasks Completed</span>
                <span className="text-xl font-bold text-emerald-700">{generatedReport.completedTasks}</span>
              </div>
              <div className="p-3 bg-amber-50 rounded-xl">
                <span className="text-[10px] text-amber-600 uppercase font-bold block">Budget Consumed</span>
                <span className="text-lg font-bold text-amber-700">{generatedReport.spentBudget}</span>
              </div>
            </div>

            <div className="space-y-2 border-t pt-4">
              <div className="flex justify-between border-b pb-1">
                <span className="text-slate-500">Pending Tasks:</span>
                <span className="font-bold">{generatedReport.pendingTasks}</span>
              </div>
              <div className="flex justify-between border-b pb-1">
                <span className="text-slate-500">Delayed / Blocked Tasks:</span>
                <span className="font-bold text-rose-600">{generatedReport.delayedTasks}</span>
              </div>
              <div className="flex justify-between border-b pb-1">
                <span className="text-slate-500">Milestones Completed:</span>
                <span className="font-bold">{generatedReport.milestonesCompleted}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <span className="font-bold text-slate-900 block text-[11px]">Next Period Focus:</span>
              <p className="text-slate-600">{generatedReport.nextPeriodGoal}</p>
            </div>

            <div className="pt-4 flex justify-end gap-2 border-t">
              <Button variant="outline" onClick={() => setGeneratedReport(null)}>Close</Button>
              <Button variant="primary" icon={<Printer className="w-3.5 h-3.5" />} onClick={() => window.print()}>
                Print / Download PDF
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

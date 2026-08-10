'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTenant } from '@/lib/tenant-context';
import { erpStore } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { 
  Briefcase, Calendar, DollarSign, CheckSquare, Flag, MessageSquare, Send, ArrowLeft, Shield, AlertTriangle, CheckCircle2, Clock
} from 'lucide-react';
import Link from 'next/link';

export default function SingleProjectDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const { activeTenant, activeUser } = useTenant();
  const tenantId = activeTenant?.id || 'tenant-demo';

  const [commentText, setCommentText] = useState('');
  const [isClientVisible, setIsClientVisible] = useState(true);

  let project = null;
  try {
    project = erpStore.getProjectById(projectId, tenantId, activeUser.role, activeUser.clientId);
  } catch (err: any) {
    return (
      <div className="p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">403 Access Violation</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Cross-tenant security enforcement: User tenant [{tenantId}] cannot access target project [{projectId}].
        </p>
        <Button variant="outline" onClick={() => router.push('/projects')}>Back to Projects</Button>
      </div>
    );
  }

  if (!project) return <div className="p-8 text-center text-xs">Project not found</div>;

  const tasks = erpStore.getTasks(tenantId, project.id);
  const milestones = erpStore.getMilestones(tenantId, project.id, activeUser.role);
  const comments = erpStore.getComments(tenantId, project.id, activeUser.role);
  const documents = erpStore.getDocuments(tenantId, activeUser.role).filter(d => d.projectId === project.id);

  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  const blockedTasks = tasks.filter(t => t.status === 'blocked').length;

  const percentSpent = Math.min(100, Math.round((project.spent / (project.budget || 1)) * 100));
  const remainingBudget = project.budget - project.spent;

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    erpStore.addComment(tenantId, project.id, commentText, isClientVisible, activeUser);
    setCommentText('');
  };

  return (
    <div className="space-y-6">
      {/* Top Back Link */}
      <div>
        <Link href="/projects" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Project List
        </Link>
      </div>

      {/* Project Overview Banner */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{project.name}</h1>
              <Badge variant={project.status === 'in_progress' ? 'blue' : project.status === 'at_risk' ? 'rose' : 'amber'}>
                {project.status.replace('_', ' ')}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1">Client: <strong>{project.clientName}</strong> • PM: <strong>{project.projectManagerName}</strong></p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/tasks">
              <Button variant="primary" size="sm" icon={<CheckSquare className="w-3.5 h-3.5" />}>
                Kanban Task Board
              </Button>
            </Link>
          </div>
        </div>

        {/* Financial & Timeline Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Total Budget</span>
            <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">₹{project.budget.toLocaleString('en-IN')}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Amount Consumed</span>
            <span className="font-bold text-brand-600 dark:text-brand-400 text-sm">₹{project.spent.toLocaleString('en-IN')} ({percentSpent}%)</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Remaining Budget</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">₹{remainingBudget.toLocaleString('en-IN')}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Timeline</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">{project.startDate} to {project.expectedEndDate}</span>
          </div>
        </div>
      </Card>

      {/* Task & Milestone KPI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Task Counters */}
        <Card className="space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <CheckSquare className="w-4 h-4 text-brand-500" /> Task Status Summary
          </h3>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl">
              <div className="font-bold text-emerald-700 dark:text-emerald-300 text-base">{completedTasks}</div>
              <div className="text-[10px] text-emerald-600">Completed</div>
            </div>
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 rounded-xl">
              <div className="font-bold text-blue-700 dark:text-blue-300 text-base">{inProgressTasks}</div>
              <div className="text-[10px] text-blue-600">In Progress</div>
            </div>
            <div className="p-2.5 bg-rose-50 dark:bg-rose-950/40 rounded-xl">
              <div className="font-bold text-rose-700 dark:text-rose-300 text-base">{blockedTasks}</div>
              <div className="text-[10px] text-rose-600">Blocked</div>
            </div>
          </div>
        </Card>

        {/* Milestones Gauge */}
        <Card className="space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <Flag className="w-4 h-4 text-purple-500" /> Project Milestones
          </h3>
          <div className="space-y-2">
            {milestones.map(m => (
              <div key={m.id} className="p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-xs flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100">{m.title}</div>
                  <div className="text-[10px] text-slate-400">Due: {m.dueDate}</div>
                </div>
                <Badge variant={m.status === 'completed' ? 'green' : m.status === 'delayed' ? 'rose' : 'blue'} size="sm">
                  {m.completionPercentage}%
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Documents */}
        <Card className="space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            Project Deliverables & Documents
          </h3>
          <div className="space-y-2 text-xs">
            {documents.map(d => (
              <div key={d.id} className="p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg flex items-center justify-between">
                <div className="truncate font-medium text-slate-800 dark:text-slate-200">{d.name}</div>
                <Badge variant="slate" size="sm">{d.currentVersion}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Discussion & Communication Board */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-brand-500" /> Project Communication & Updates
          </h3>
          {activeUser.role !== 'client' && (
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={isClientVisible}
                onChange={(e) => setIsClientVisible(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span>Client-Visible Comment</span>
            </label>
          )}
        </div>

        {/* Existing Comments */}
        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {comments.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">No comments posted yet.</p>
          ) : (
            comments.map(c => (
              <div key={c.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-xs space-y-1 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-slate-100">{c.userName} ({c.userRole.replace('_', ' ')})</span>
                  <div className="flex items-center gap-2">
                    {c.isClientVisible && (
                      <span className="text-[9px] px-1.5 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 rounded">Client Visible</span>
                    )}
                    <span className="text-[10px] text-slate-400">{new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
                <p className="text-slate-700 dark:text-slate-300">{c.content}</p>
              </div>
            ))
          )}
        </div>

        {/* Comment Box */}
        <form onSubmit={handleSendComment} className="flex gap-2">
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a project comment or status update..."
            className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-brand-500"
          />
          <Button variant="primary" type="submit" icon={<Send className="w-3.5 h-3.5" />}>
            Post
          </Button>
        </form>
      </Card>
    </div>
  );
}

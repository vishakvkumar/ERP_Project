'use client';

import React, { useState } from 'react';
import { useTenant } from '@/lib/tenant-context';
import { erpStore } from '@/lib/db';
import { Priority, Task, TaskStatus } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { 
  CheckSquare, Plus, Search, Filter, LayoutGrid, List, Clock, User, AlertCircle, CheckCircle2, ArrowRight
} from 'lucide-react';

export default function TasksPage() {
  const { activeTenant, activeUser } = useTenant();
  const tenantId = activeTenant?.id || 'tenant-demo';

  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('2026-08-30');
  const [estimatedHours, setEstimatedHours] = useState<number>(20);

  const projects = erpStore.getProjects(tenantId, activeUser.role, activeUser.id, activeUser.clientId);
  const tasks = erpStore.getTasks(tenantId);

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (t.projectName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = selectedPriority === 'all' || t.priority === selectedPriority;
    return matchesSearch && matchesPriority;
  });

  const columns: { status: TaskStatus; title: string; color: string }[] = [
    { status: 'todo', title: 'To Do', color: 'border-t-slate-400' },
    { status: 'in_progress', title: 'In Progress', color: 'border-t-blue-500' },
    { status: 'blocked', title: 'Blocked / Issue', color: 'border-t-rose-500' },
    { status: 'review', title: 'Code Review', color: 'border-t-purple-500' },
    { status: 'completed', title: 'Completed', color: 'border-t-emerald-500' },
  ];

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    erpStore.updateTaskStatus(taskId, tenantId, newStatus, activeUser);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !projectId) return;

    erpStore.createTask(
      tenantId,
      {
        title,
        projectId,
        description,
        priority,
        status: 'todo',
        dueDate,
        estimatedHours: Number(estimatedHours)
      },
      activeUser
    );

    setIsAddModalOpen(false);
    setTitle('');
    setDescription('');
  };

  const priorityVariant: Record<Priority, 'slate' | 'blue' | 'amber' | 'rose'> = {
    low: 'slate',
    medium: 'blue',
    high: 'amber',
    critical: 'rose'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Interactive Task Kanban</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage project task execution, update statuses, track estimated vs actual hours, and resolve blockers.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex items-center bg-slate-200 dark:bg-slate-800 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors ${
                viewMode === 'kanban' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs' : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Kanban
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors ${
                viewMode === 'list' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs' : 'text-slate-500'
              }`}
            >
              <List className="w-3.5 h-3.5" /> Data List
            </button>
          </div>

          <Button 
            variant="primary" 
            size="sm" 
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              if (projects.length > 0) setProjectId(projects[0].id);
              setIsAddModalOpen(true);
            }}
          >
            Create Task
          </Button>
        </div>
      </div>

      {/* Filter Controls */}
      <Card className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search task title or project..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 outline-none"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 outline-none font-medium"
          >
            <option value="all">All Priorities ({tasks.length})</option>
            <option value="critical">Critical ({tasks.filter(t => t.priority === 'critical').length})</option>
            <option value="high">High ({tasks.filter(t => t.priority === 'high').length})</option>
            <option value="medium">Medium ({tasks.filter(t => t.priority === 'medium').length})</option>
          </select>
        </div>
      </Card>

      {/* Kanban Board View */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {columns.map(col => {
            const colTasks = filteredTasks.filter(t => t.status === col.status);

            return (
              <div key={col.status} className="bg-slate-100 dark:bg-slate-900/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col min-h-[500px]">
                {/* Column Header */}
                <div className={`border-t-4 ${col.color} pt-2 pb-3 flex items-center justify-between mb-3 border-b border-slate-200 dark:border-slate-800`}>
                  <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{col.title}</span>
                  <span className="text-[10px] px-2 py-0.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full font-bold">
                    {colTasks.length}
                  </span>
                </div>

                {/* Column Task Cards */}
                <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                  {colTasks.map(task => (
                    <Card key={task.id} hoverEffect className="p-3 bg-white dark:bg-slate-900 space-y-2 text-xs border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 truncate">{task.projectName}</span>
                        <Badge variant={priorityVariant[task.priority]} size="sm">
                          {task.priority}
                        </Badge>
                      </div>

                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-xs leading-snug">{task.title}</h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2">{task.description}</p>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Due {task.dueDate}</span>
                        <span>{task.actualHours}/{task.estimatedHours} hrs</span>
                      </div>

                      {/* Quick Action to Move Status */}
                      <div className="pt-2 flex justify-between items-center gap-1 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400">Move to:</span>
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                          className="text-[10px] px-1.5 py-0.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-slate-700 dark:text-slate-300 font-medium"
                        >
                          <option value="todo">To Do</option>
                          <option value="in_progress">In Progress</option>
                          <option value="blocked">Blocked</option>
                          <option value="review">Review</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <Card className="p-0 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-3">Task Title</th>
                <th className="p-3">Project</th>
                <th className="p-3">Assignee</th>
                <th className="p-3">Priority</th>
                <th className="p-3">Status</th>
                <th className="p-3">Due Date</th>
                <th className="p-3">Est. Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTasks.map(t => (
                <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">{t.title}</td>
                  <td className="p-3 text-slate-500">{t.projectName}</td>
                  <td className="p-3 text-slate-700 dark:text-slate-300">{t.assigneeName || 'Elena Rostova'}</td>
                  <td className="p-3">
                    <Badge variant={priorityVariant[t.priority]} size="sm">{t.priority}</Badge>
                  </td>
                  <td className="p-3">
                    <Badge variant={t.status === 'completed' ? 'green' : t.status === 'blocked' ? 'rose' : 'blue'} size="sm">
                      {t.status.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td className="p-3 text-slate-500">{t.dueDate}</td>
                  <td className="p-3 text-slate-500">{t.estimatedHours} hrs</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Create Task Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create Project Task"
        subtitle="Add a new deliverable task to project Kanban board"
      >
        <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Task Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Implement GST Tax calculation engine"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Project *</label>
              <select
                required
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Estimated Hours</label>
              <input
                type="number"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Task Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Technical requirements and acceptance criteria..."
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Task
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

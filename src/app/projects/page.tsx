'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTenant } from '@/lib/tenant-context';
import { erpStore } from '@/lib/db';
import { BillingModel, Priority, ProjectStatus } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Modal } from '@/components/ui/Modal';
import { 
  Briefcase, Plus, Search, Filter, Calendar, DollarSign, UserCheck, ChevronRight, AlertTriangle, Layers
} from 'lucide-react';

export default function ProjectsPage() {
  const { activeTenant, activeUser } = useTenant();
  const tenantId = activeTenant?.id || 'tenant-demo';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [clientId, setClientId] = useState('');
  const [description, setDescription] = useState('');
  const [billingModel, setBillingModel] = useState<BillingModel>('fixed_price');
  const [budget, setBudget] = useState<number>(1000000);
  const [priority, setPriority] = useState<Priority>('high');
  const [startDate, setStartDate] = useState('2026-09-01');
  const [expectedEndDate, setExpectedEndDate] = useState('2026-12-31');

  const clients = erpStore.getClients(tenantId, activeUser.role, activeUser.clientId);
  const projects = erpStore.getProjects(tenantId, activeUser.role, activeUser.id, activeUser.clientId);

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (p.clientName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || p.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !clientId) return;

    erpStore.createProject(
      tenantId,
      {
        name,
        clientId,
        description,
        billingModel,
        budget: Number(budget),
        priority,
        status: 'planning',
        startDate,
        expectedEndDate,
        projectManagerId: activeUser.id,
        projectManagerName: activeUser.fullName
      },
      activeUser
    );

    setIsAddModalOpen(false);
    setName('');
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
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Project Management & Billing</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Monitor active projects, billing models, budget allocation, milestones, and task execution.
          </p>
        </div>
        {activeUser.role !== 'client' && activeUser.role !== 'employee' && (
          <Button 
            variant="primary" 
            size="sm" 
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              if (clients.length > 0) setClientId(clients[0].id);
              setIsAddModalOpen(true);
            }}
          >
            Create New Project
          </Button>
        )}
      </div>

      {/* Controls */}
      <Card className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search projects by name or client..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-500/50 outline-none"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 outline-none font-medium"
          >
            <option value="all">All Project Statuses ({projects.length})</option>
            <option value="in_progress">In Progress ({projects.filter(p => p.status === 'in_progress').length})</option>
            <option value="at_risk">At Risk ({projects.filter(p => p.status === 'at_risk').length})</option>
            <option value="planning">Planning ({projects.filter(p => p.status === 'planning').length})</option>
          </select>
        </div>
      </Card>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProjects.map((project) => {
          const percentSpent = Math.min(100, Math.round((project.spent / (project.budget || 1)) * 100));

          return (
            <Card key={project.id} hoverEffect className="flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 leading-snug">{project.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">Client: {project.clientName}</p>
                  </div>
                  <Badge variant={project.status === 'in_progress' ? 'blue' : project.status === 'at_risk' ? 'rose' : 'amber'} size="sm">
                    {project.status.replace('_', ' ')}
                  </Badge>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{project.description}</p>

                {/* Billing Model Tag & Priority */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded font-medium capitalize">
                    {project.billingModel.replace('_', ' ')}
                  </span>
                  <Badge variant={priorityVariant[project.priority]} size="sm">
                    {project.priority} priority
                  </Badge>
                </div>

                {/* Budget Meter */}
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-xs text-slate-500 font-medium">
                    <span>Budget Consumed</span>
                    <span>₹{project.spent.toLocaleString('en-IN')} / ₹{project.budget.toLocaleString('en-IN')} ({percentSpent}%)</span>
                  </div>
                  <ProgressBar value={percentSpent} color={percentSpent > 85 ? 'rose' : 'blue'} size="sm" />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">PM: {project.projectManagerName || 'Marcus Brody'}</span>
                <Link href={`/projects/${project.id}`}>
                  <Button variant="outline" size="sm" icon={<ChevronRight className="w-3.5 h-3.5" />}>
                    Dashboard
                  </Button>
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Create Project Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create New Project"
        subtitle="Define project specs, select billing model, allocate budget & assign PM"
      >
        <form onSubmit={handleCreateProject} className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Project Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Next.js Enterprise ERP System"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Select Client *</label>
              <select
                required
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              >
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.companyName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Billing Model</label>
              <select
                value={billingModel}
                onChange={(e) => setBillingModel(e.target.value as BillingModel)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              >
                <option value="fixed_price">Fixed Price</option>
                <option value="time_and_material">Time & Material</option>
                <option value="milestone">Milestone-based</option>
                <option value="retainer">Monthly Retainer</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Total Budget (INR) *</label>
              <input
                type="number"
                required
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              />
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

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Scope of work details..."
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Project
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

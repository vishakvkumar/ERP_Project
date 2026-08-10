'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTenant } from '@/lib/tenant-context';
import { erpStore } from '@/lib/db';
import { Client, ClientStatus } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { 
  Users, UserPlus, Search, Filter, Globe, Building2, Phone, Mail, FileText, CheckCircle, Clock, ChevronRight, Plus
} from 'lucide-react';

export default function ClientsPage() {
  const { activeTenant, activeUser } = useTenant();
  const tenantId = activeTenant?.id || 'tenant-demo';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state for creating client
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newIndustry, setNewIndustry] = useState('Technology');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newState, setNewState] = useState('Maharashtra');
  const [newGstin, setNewGstin] = useState('');

  const clients = erpStore.getClients(tenantId, activeUser.role, activeUser.clientId);

  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      client.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (client.industry || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = selectedStatus === 'all' || client.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyName || !newEmail) return;

    erpStore.createClient(
      tenantId,
      {
        companyName: newCompanyName,
        industry: newIndustry,
        email: newEmail,
        phone: newPhone,
        state: newState,
        gstin: newGstin,
        status: 'onboarding',
        onboarding: {
          step1CompanyInfo: true,
          step2Contacts: true,
          step3BillingInfo: false,
          step4DocumentsUploaded: 20,
          step5VerificationStatus: 'pending'
        }
      },
      activeUser
    );

    setIsAddModalOpen(false);
    setNewCompanyName('');
    setNewEmail('');
    setNewPhone('');
    setNewGstin('');
  };

  const statusVariantMap: Record<ClientStatus, 'green' | 'amber' | 'blue' | 'rose' | 'purple' | 'slate'> = {
    active: 'green',
    pending_approval: 'amber',
    onboarding: 'blue',
    lead: 'purple',
    suspended: 'rose',
    inactive: 'slate',
    archived: 'slate',
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Client Portfolio</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage organization clients, track onboarding status, tax profiles, and project assignments.
          </p>
        </div>
        {activeUser.role !== 'client' && (
          <Button 
            variant="primary" 
            size="sm" 
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setIsAddModalOpen(true)}
          >
            Add New Client
          </Button>
        )}
      </div>

      {/* Search & Status Filters */}
      <Card className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by company name, email, or industry..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-500/50 outline-none"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-brand-500/50 outline-none w-full sm:w-auto font-medium"
          >
            <option value="all">All Statuses ({clients.length})</option>
            <option value="active">Active ({clients.filter(c => c.status === 'active').length})</option>
            <option value="pending_approval">Pending Approval ({clients.filter(c => c.status === 'pending_approval').length})</option>
            <option value="onboarding">Onboarding ({clients.filter(c => c.status === 'onboarding').length})</option>
            <option value="lead">Leads ({clients.filter(c => c.status === 'lead').length})</option>
          </select>
        </div>
      </Card>

      {/* Clients Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredClients.map((client) => (
          <Card key={client.id} hoverEffect className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 leading-snug">{client.companyName}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                    <Building2 className="w-3 h-3 text-slate-400" /> {client.industry} • {client.state || 'India'}
                  </p>
                </div>
                <Badge variant={statusVariantMap[client.status]} size="sm">
                  {client.status.replace('_', ' ')}
                </Badge>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{client.email}</span>
                </div>
                {client.gstin && (
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-mono text-[11px]">GSTIN: {client.gstin}</span>
                  </div>
                )}
              </div>

              {/* Onboarding Mini Progress Bar if onboarding */}
              {client.status !== 'active' && (
                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700/60 space-y-1.5">
                  <div className="flex justify-between text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    <span>Onboarding Wizard</span>
                    <span>{client.onboarding.step4DocumentsUploaded}% Complete</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-brand-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${client.onboarding.step4DocumentsUploaded}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[10px] text-slate-400">Added {client.createdAt.split('T')[0]}</span>
              <Link href={`/clients/${client.id}`}>
                <Button variant="outline" size="sm" icon={<ChevronRight className="w-3.5 h-3.5" />}>
                  Profile
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>

      {/* Add Client Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Client Lead"
        subtitle="Initiate client record and invite for multi-step self-onboarding wizard"
      >
        <form onSubmit={handleCreateClient} className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Company Name *</label>
            <input
              type="text"
              required
              value={newCompanyName}
              onChange={(e) => setNewCompanyName(e.target.value)}
              placeholder="e.g. Acme Innovations Pvt Ltd"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Industry</label>
              <select
                value={newIndustry}
                onChange={(e) => setNewIndustry(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              >
                <option value="Technology">Technology / IT</option>
                <option value="Financial Services">Financial Services</option>
                <option value="Healthcare SaaS">Healthcare</option>
                <option value="Supply Chain">Supply Chain / Logistics</option>
                <option value="Pharmaceuticals">Pharmaceuticals</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">State Code (GST)</label>
              <select
                value={newState}
                onChange={(e) => setNewState(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              >
                <option value="Maharashtra">Maharashtra (27)</option>
                <option value="Karnataka">Karnataka (29)</option>
                <option value="Telangana">Telangana (36)</option>
                <option value="Delhi">Delhi (07)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Contact Email *</label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="billing@company.com"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">GSTIN Number</label>
              <input
                type="text"
                value={newGstin}
                onChange={(e) => setNewGstin(e.target.value)}
                placeholder="27AAABC1234F1Z8"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save & Send Invitation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

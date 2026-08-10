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
  Building2, Mail, Phone, Globe, MapPin, FileText, CheckCircle2, AlertCircle, ArrowLeft, ShieldCheck, Briefcase, CreditCard, FolderGit2, History, UserCheck, Check
} from 'lucide-react';
import Link from 'next/link';

export default function ClientProfilePage() {
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;
  const { activeTenant, activeUser } = useTenant();
  const tenantId = activeTenant?.id || 'tenant-demo';

  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'contacts' | 'documents' | 'invoices' | 'payments' | 'activity'>('overview');

  let client = null;
  try {
    client = erpStore.getClientById(clientId, tenantId, activeUser.role, activeUser.clientId);
  } catch (err: any) {
    return (
      <div className="p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">403 Access Violation / Not Found</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Cross-tenant security enforcement: Authenticated tenant [{tenantId}] does not have permission to view target client [{clientId}].
        </p>
        <Button variant="outline" onClick={() => router.push('/clients')}>Return to Client List</Button>
      </div>
    );
  }

  if (!client) {
    return <div className="p-8 text-center text-xs text-slate-500">Client not found</div>;
  }

  const projects = erpStore.getProjects(tenantId, activeUser.role, activeUser.id, activeUser.clientId).filter(p => p.clientId === client.id);
  const invoices = erpStore.getInvoices(tenantId, activeUser.role, activeUser.clientId).filter(i => i.clientId === client.id);
  const payments = erpStore.getPayments(tenantId, activeUser.role, activeUser.clientId).filter(p => p.clientId === client.id);
  const documents = erpStore.getDocuments(tenantId, activeUser.role).filter(d => d.clientId === client.id);
  const auditLogs = erpStore.getAuditLogs(tenantId, activeUser.role).filter(a => a.entityId === client.id);

  const handleApproveOnboarding = () => {
    erpStore.updateClientStatus(client.id, tenantId, 'active', activeUser);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation Back Link */}
      <div className="flex items-center justify-between">
        <Link href="/clients" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Client Directory
        </Link>

        {client.status === 'pending_approval' && (activeUser.role === 'company_admin' || activeUser.role === 'super_admin') && (
          <Button variant="success" size="sm" icon={<Check className="w-4 h-4" />} onClick={handleApproveOnboarding}>
            Approve Client Onboarding
          </Button>
        )}
      </div>

      {/* Client Profile Header Banner */}
      <Card className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-600 text-white font-bold text-xl flex items-center justify-center shadow-lg shadow-brand-500/20 shrink-0">
              {client.companyName[0]}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{client.companyName}</h1>
                <Badge variant={client.status === 'active' ? 'green' : client.status === 'pending_approval' ? 'amber' : 'blue'}>
                  {client.status.replace('_', ' ')}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-3 flex-wrap">
                <span>Industry: <strong>{client.industry}</strong></span>
                <span>•</span>
                <span>GSTIN: <strong className="font-mono">{client.gstin || 'N/A'}</strong></span>
                <span>•</span>
                <span>State: <strong>{client.state || 'Maharashtra'}</strong></span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/onboarding">
              <Button variant="outline" size="sm" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
                Onboarding Stepper ({client.onboarding.step4DocumentsUploaded}%)
              </Button>
            </Link>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pt-4 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: Building2 },
            { id: 'projects', label: `Projects (${projects.length})`, icon: Briefcase },
            { id: 'invoices', label: `Invoices (${invoices.length})`, icon: FileText },
            { id: 'payments', label: `Payments (${payments.length})`, icon: CreditCard },
            { id: 'documents', label: `Documents (${documents.length})`, icon: FolderGit2 },
            { id: 'activity', label: 'Activity Trail', icon: History },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all shrink-0 ${
                  isActive
                    ? 'border-brand-600 text-brand-600 dark:text-brand-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2 space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
              Company Registration & Tax Details
            </h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Legal Entity Name</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{client.legalName || client.companyName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Tax Identification (PAN)</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">{client.taxId || 'PANABC1234F'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">GSTIN Registration</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">{client.gstin || '27AAABC1234F1Z8'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Website</span>
                <a href={client.website} target="_blank" className="text-brand-600 hover:underline">{client.website || 'N/A'}</a>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Billing Address</span>
                <span className="text-slate-800 dark:text-slate-200">{client.address || 'Suite 402, BKC, Mumbai 400051'}</span>
              </div>
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
              Primary Contacts
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100">{client.primaryContactName || 'David Harrison'}</div>
                <div className="text-slate-500 text-[11px]">VP of Technology (Primary)</div>
                <div className="text-brand-600 text-[11px]">{client.primaryContactEmail || client.email}</div>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100">Finance & Accounts Team</div>
                <div className="text-slate-500 text-[11px]">Accounts Payable Lead</div>
                <div className="text-brand-600 text-[11px]">billing@{client.companyName.toLowerCase().replace(/[^a-z]/g, '')}.com</div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'projects' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map(proj => (
            <Card key={proj.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">{proj.name}</h4>
                <Badge variant={proj.status === 'in_progress' ? 'blue' : 'rose'}>{proj.status}</Badge>
              </div>
              <p className="text-xs text-slate-500">{proj.description}</p>
              <div className="flex justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                <span>Budget: ₹{proj.budget.toLocaleString('en-IN')}</span>
                <span>Spent: ₹{proj.spent.toLocaleString('en-IN')}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'invoices' && (
        <Card className="space-y-4">
          <h3 className="font-bold text-sm border-b border-slate-100 dark:border-slate-800 pb-3">Client Invoices</h3>
          <div className="space-y-2">
            {invoices.map(inv => (
              <div key={inv.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold font-mono text-slate-900 dark:text-slate-100">{inv.invoiceNumber}</div>
                  <div className="text-[11px] text-slate-500">{inv.projectName} • Date: {inv.invoiceDate}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-900 dark:text-slate-100">₹{inv.totalAmount.toLocaleString('en-IN')}</span>
                  <Badge variant={inv.status === 'paid' ? 'green' : 'amber'}>{inv.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'documents' && (
        <Card className="space-y-4">
          <h3 className="font-bold text-sm border-b border-slate-100 dark:border-slate-800 pb-3">Client Documents & Contracts</h3>
          <div className="space-y-2">
            {documents.map(doc => (
              <div key={doc.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100">{doc.name}</div>
                  <div className="text-[11px] text-slate-500">Category: {doc.category} • Version: {doc.currentVersion}</div>
                </div>
                <Badge variant="blue">{doc.accessLevel.replace('_', ' ')}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'activity' && (
        <Card className="space-y-3">
          <h3 className="font-bold text-sm border-b border-slate-100 dark:border-slate-800 pb-3">Client Audit Trail</h3>
          <div className="space-y-2 text-xs">
            {auditLogs.map(log => (
              <div key={log.id} className="p-2.5 bg-slate-50 dark:bg-slate-800/40 rounded-lg flex items-center justify-between">
                <div>
                  <span className="font-bold text-brand-600">{log.action}</span> by {log.actorName}
                </div>
                <span className="text-[10px] text-slate-400">{log.timestamp.split('T')[0]}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

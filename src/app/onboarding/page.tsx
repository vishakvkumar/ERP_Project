'use client';

import React, { useState } from 'react';
import { useTenant } from '@/lib/tenant-context';
import { erpStore } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { 
  CheckCircle2, Clock, FileCheck, ShieldAlert, Upload, Building2, User, CreditCard, ChevronRight, Check, AlertCircle, Sparkles
} from 'lucide-react';

export default function OnboardingWorkflowPage() {
  const { activeTenant, activeUser } = useTenant();
  const tenantId = activeTenant?.id || 'tenant-demo';

  const clients = erpStore.getClients(tenantId, activeUser.role, activeUser.clientId);
  const [selectedClientId, setSelectedClientId] = useState<string>(clients[2]?.id || clients[0]?.id || '');
  const selectedClient = clients.find(c => c.id === selectedClientId) || clients[0];

  const handleApproveClient = () => {
    if (!selectedClient) return;
    erpStore.updateClientStatus(selectedClient.id, tenantId, 'active', activeUser);
    alert(`Client ${selectedClient.companyName} has been approved and activated!`);
  };

  const steps = [
    { number: 1, title: 'Company Information', key: 'step1CompanyInfo', icon: Building2 },
    { number: 2, title: 'Contact Information', key: 'step2Contacts', icon: User },
    { number: 3, title: 'Billing & GST Details', key: 'step3BillingInfo', icon: CreditCard },
    { number: 4, title: 'Document Verification', key: 'step4DocumentsUploaded', icon: Upload },
    { number: 5, title: 'Admin Final Approval', key: 'step5VerificationStatus', icon: FileCheck },
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Client Onboarding Stepper & Verification Hub
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Automated multi-stage client verification wizard, document collection, and compliance review.
          </p>
        </div>

        {/* Client Selector Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Select Client:</span>
          <select
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 font-semibold outline-none"
          >
            {clients.map(c => (
              <option key={c.id} value={c.id}>
                {c.companyName} ({c.status.replace('_', ' ')})
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedClient && (
        <div className="space-y-6">
          {/* Stepper Visual Component */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-100 dark:bg-brand-950 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center text-lg">
                  {selectedClient.companyName[0]}
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{selectedClient.companyName}</h2>
                  <p className="text-xs text-slate-500">Submitted on {selectedClient.createdAt.split('T')[0]}</p>
                </div>
              </div>
              <Badge variant={selectedClient.status === 'active' ? 'green' : selectedClient.status === 'pending_approval' ? 'amber' : 'blue'} size="md">
                {selectedClient.status.replace('_', ' ')}
              </Badge>
            </div>

            {/* Stepper Workflow Progress Bar */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              {steps.map((step) => {
                const Icon = step.icon;
                let isComplete = false;
                let isCurrent = false;

                if (step.number === 1) isComplete = selectedClient.onboarding.step1CompanyInfo;
                if (step.number === 2) isComplete = selectedClient.onboarding.step2Contacts;
                if (step.number === 3) isComplete = selectedClient.onboarding.step3BillingInfo;
                if (step.number === 4) isComplete = selectedClient.onboarding.step4DocumentsUploaded >= 80;
                if (step.number === 5) isComplete = selectedClient.status === 'active';

                if (!isComplete && (step.number === 4 || step.number === 5)) isCurrent = true;

                return (
                  <div 
                    key={step.number} 
                    className={`p-3 rounded-xl border transition-all ${
                      isComplete 
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300'
                        : isCurrent
                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider">Step {step.number}</span>
                      {isComplete ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-500" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 font-semibold text-xs">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{step.title}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Stepper Details Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 space-y-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
                Required Onboarding Documents Checklist
              </h3>
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center justify-between border border-slate-200 dark:border-slate-700/60">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">Certificate of Incorporation / Registration</div>
                      <div className="text-[11px] text-slate-500">Uploaded: Certificate_of_Incorporation_2026.pdf (1.8 MB)</div>
                    </div>
                  </div>
                  <Badge variant="green">Verified</Badge>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center justify-between border border-slate-200 dark:border-slate-700/60">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">GSTIN Registration & Tax Certificate</div>
                      <div className="text-[11px] text-slate-500">Uploaded: GST_Registration_27AAABC.pdf (950 KB)</div>
                    </div>
                  </div>
                  <Badge variant="green">Verified</Badge>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center justify-between border border-slate-200 dark:border-slate-700/60">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">Master Services Agreement (MSA) / NDA</div>
                      <div className="text-[11px] text-slate-500">Uploaded: Signed_NDA_Mutual.pdf (2.1 MB)</div>
                    </div>
                  </div>
                  <Badge variant="green">Verified</Badge>
                </div>
              </div>
            </Card>

            {/* Admin Review Action Card */}
            <Card className="space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-brand-500" /> Compliance Review Panel
                </h3>
                <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 rounded-xl text-xs space-y-2">
                  <div className="font-semibold text-blue-900 dark:text-blue-200">Verification Status</div>
                  <p className="text-blue-800 dark:text-blue-300 text-[11px]">
                    All 3 mandatory compliance documents uploaded. GSTIN tax details validated for state {selectedClient.state || 'Maharashtra'}.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                {selectedClient.status === 'active' ? (
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-center font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Client Onboarding Approved & Active
                  </div>
                ) : (
                  <Button 
                    variant="success" 
                    className="w-full"
                    icon={<Check className="w-4 h-4" />}
                    onClick={handleApproveClient}
                  >
                    Approve Onboarding & Activate Client
                  </Button>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

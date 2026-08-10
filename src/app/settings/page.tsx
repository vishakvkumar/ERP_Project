'use client';

import React, { useState } from 'react';
import { useTenant } from '@/lib/tenant-context';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Settings, Save, Building2, ShieldCheck, CreditCard } from 'lucide-react';

export default function SettingsPage() {
  const { activeTenant } = useTenant();
  const [orgName, setOrgName] = useState(activeTenant?.name || 'Demo Technology Solutions');
  const [gstin, setGstin] = useState(activeTenant?.gstin || '27AAACD1234E1Z5');
  const [stateCode, setStateCode] = useState(activeTenant?.stateCode || '27');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Organization tax settings updated successfully!');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Organization & Tax Settings</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Configure organization profile, Indian GST tax rules, and system defaults.
        </p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 border-b pb-3">
            Company Tax Profile
          </h3>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Company Legal Name *</label>
            <input
              type="text"
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Organization GSTIN *</label>
              <input
                type="text"
                required
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Home State Code (Place of Supply)</label>
              <select
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              >
                <option value="27">27 — Maharashtra</option>
                <option value="29">29 — Karnataka</option>
                <option value="36">36 — Telangana</option>
                <option value="07">07 — Delhi</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t flex justify-end">
            <Button variant="primary" type="submit" icon={<Save className="w-4 h-4" />}>
              Save Settings
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

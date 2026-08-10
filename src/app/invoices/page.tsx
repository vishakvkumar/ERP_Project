'use client';

import React, { useState } from 'react';
import { useTenant } from '@/lib/tenant-context';
import { erpStore } from '@/lib/db';
import { calculateIndianGST } from '@/lib/tax-engine';
import { Invoice, InvoiceItem, InvoiceStatus } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { 
  FileText, Plus, Search, Filter, Printer, Download, DollarSign, CheckCircle2, Clock, Building2, Send, ArrowRight
} from 'lucide-react';

export default function InvoicesPage() {
  const { activeTenant, activeUser } = useTenant();
  const tenantId = activeTenant?.id || 'tenant-demo';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);

  // Invoice creation form state
  const [clientId, setClientId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [itemDescription, setItemDescription] = useState('Software Engineering Services');
  const [hsnSac, setHsnSac] = useState('998314');
  const [unitPrice, setUnitPrice] = useState<number>(500000);
  const [applyTds, setApplyTds] = useState(true);

  const clients = erpStore.getClients(tenantId, activeUser.role, activeUser.clientId);
  const projects = erpStore.getProjects(tenantId, activeUser.role, activeUser.id, activeUser.clientId);
  const invoices = erpStore.getInvoices(tenantId, activeUser.role, activeUser.clientId);

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          inv.clientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || inv.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || !projectId) return;

    const selectedClient = clients.find(c => c.id === clientId);
    const vendorState = activeTenant?.stateCode || '27';
    const clientState = selectedClient?.state === 'Karnataka' ? '29' : '27'; // Example check

    const taxCalc = calculateIndianGST({
      vendorStateCode: vendorState,
      clientStateCode: clientState,
      subtotal: Number(unitPrice),
      discount: 0,
      taxRatePercent: 18,
      applyTds: applyTds,
      tdsRatePercent: 10
    });

    const item: InvoiceItem = {
      id: `item-${Date.now()}`,
      description: itemDescription,
      hsnSac: hsnSac,
      quantity: 1,
      unitPrice: Number(unitPrice),
      taxRate: 18,
      amount: Number(unitPrice)
    };

    erpStore.createInvoice(
      tenantId,
      {
        clientId,
        projectId,
        invoiceDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
        currency: 'INR',
        subtotal: taxCalc.taxableAmount,
        discount: 0,
        cgstAmount: taxCalc.cgstAmount,
        sgstAmount: taxCalc.sgstAmount,
        igstAmount: taxCalc.igstAmount,
        tdsAmount: taxCalc.tdsAmount,
        totalAmount: taxCalc.totalAmount,
        status: 'sent',
        items: [item]
      },
      activeUser
    );

    setIsAddModalOpen(false);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const statusVariant: Record<InvoiceStatus, 'green' | 'amber' | 'blue' | 'rose' | 'slate' | 'purple'> = {
    paid: 'green',
    partially_paid: 'amber',
    sent: 'blue',
    viewed: 'purple',
    pending_approval: 'amber',
    draft: 'slate',
    overdue: 'rose',
    cancelled: 'slate',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Financial Invoices & Indian GST</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            GST tax compliance engine (CGST, SGST, IGST, TDS), HSN/SAC line items, PDF generation, and payment status tracking.
          </p>
        </div>
        {activeUser.role !== 'client' && (
          <Button 
            variant="primary" 
            size="sm" 
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              if (clients.length > 0) setClientId(clients[0].id);
              if (projects.length > 0) setProjectId(projects[0].id);
              setIsAddModalOpen(true);
            }}
          >
            Create Tax Invoice
          </Button>
        )}
      </div>

      {/* Filter Bar */}
      <Card className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search invoice number or client name..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 outline-none"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 outline-none font-medium"
          >
            <option value="all">All Invoices ({invoices.length})</option>
            <option value="paid">Paid ({invoices.filter(i => i.status === 'paid').length})</option>
            <option value="sent">Sent ({invoices.filter(i => i.status === 'sent').length})</option>
            <option value="overdue">Overdue ({invoices.filter(i => i.status === 'overdue').length})</option>
          </select>
        </div>
      </Card>

      {/* Invoice Data Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredInvoices.map((inv) => (
          <Card key={inv.id} hoverEffect className="p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono font-bold text-sm text-brand-600 dark:text-brand-400">{inv.invoiceNumber}</span>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm mt-0.5">{inv.clientName}</h3>
                <p className="text-xs text-slate-500">{inv.projectName}</p>
              </div>
              <Badge variant={statusVariant[inv.status]} size="sm">
                {inv.status.replace('_', ' ')}
              </Badge>
            </div>

            {/* GST Breakdown Pills */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal (Taxable Amount):</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">₹{inv.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {inv.cgstAmount > 0 && (
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>CGST (9%) + SGST (9%):</span>
                  <span>₹{(inv.cgstAmount + inv.sgstAmount).toLocaleString('en-IN')}</span>
                </div>
              )}
              {inv.igstAmount > 0 && (
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>IGST (18% Inter-state):</span>
                  <span>₹{inv.igstAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              {inv.tdsAmount > 0 && (
                <div className="flex justify-between text-rose-600 dark:text-rose-400 text-[11px]">
                  <span>Less TDS (10% Sec 194J):</span>
                  <span>- ₹{inv.tdsAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-slate-900 dark:text-slate-100 pt-1 border-t border-slate-200 dark:border-slate-700">
                <span>Net Total Payable:</span>
                <span className="text-brand-600 dark:text-brand-400">₹{inv.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-slate-400">Issued: {inv.invoiceDate} • Due: {inv.dueDate}</span>
              <Button 
                variant="outline" 
                size="sm" 
                icon={<Printer className="w-3.5 h-3.5" />}
                onClick={() => setPreviewInvoice(inv)}
              >
                PDF Invoice
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Invoice PDF Preview Modal */}
      {previewInvoice && (
        <Modal
          isOpen={!!previewInvoice}
          onClose={() => setPreviewInvoice(null)}
          title={`Tax Invoice — ${previewInvoice.invoiceNumber}`}
          subtitle="Official GST Tax Invoice Document"
          maxWidth="2xl"
        >
          <div className="space-y-6 text-xs p-4 bg-white text-slate-900 rounded-xl" id="printable-invoice">
            {/* Invoice Header */}
            <div className="flex justify-between items-start border-b pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">TAX INVOICE</h2>
                <div className="font-mono text-brand-600 font-bold">{previewInvoice.invoiceNumber}</div>
                <div className="text-slate-500 mt-1">Date: {previewInvoice.invoiceDate}</div>
                <div className="text-slate-500">Due Date: {previewInvoice.dueDate}</div>
              </div>
              <div className="text-right">
                <h3 className="font-bold text-slate-900">{activeTenant?.name || 'Demo Technology Solutions'}</h3>
                <div className="text-slate-600">GSTIN: {activeTenant?.gstin || '27AAACD1234E1Z5'}</div>
                <div className="text-slate-600">State Code: {activeTenant?.stateCode || '27 (Maharashtra)'}</div>
              </div>
            </div>

            {/* Bill To */}
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Billed To (Client):</span>
              <div className="font-bold text-slate-900 text-sm mt-0.5">{previewInvoice.clientName}</div>
              <div className="text-slate-600">GSTIN: {previewInvoice.clientGstin || '27AAABC1234F1Z8'}</div>
              <div className="text-slate-600">Project: {previewInvoice.projectName}</div>
            </div>

            {/* Line Items Table */}
            <table className="w-full text-left border">
              <thead className="bg-slate-100 font-semibold text-slate-600 uppercase text-[10px]">
                <tr>
                  <th className="p-2 border">Item Description</th>
                  <th className="p-2 border">HSN/SAC</th>
                  <th className="p-2 border text-right">Taxable Amt</th>
                  <th className="p-2 border text-right">GST Rate</th>
                </tr>
              </thead>
              <tbody>
                {previewInvoice.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="p-2 border font-medium">{item.description}</td>
                    <td className="p-2 border font-mono">{item.hsnSac || '998314'}</td>
                    <td className="p-2 border text-right">₹{item.unitPrice.toLocaleString('en-IN')}</td>
                    <td className="p-2 border text-right">{item.taxRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Tax Totals */}
            <div className="space-y-1 text-right max-w-xs ml-auto font-medium">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal:</span>
                <span>₹{previewInvoice.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {previewInvoice.cgstAmount > 0 && (
                <>
                  <div className="flex justify-between text-slate-600 text-[11px]">
                    <span>CGST (9%):</span>
                    <span>₹{previewInvoice.cgstAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 text-[11px]">
                    <span>SGST (9%):</span>
                    <span>₹{previewInvoice.sgstAmount.toLocaleString('en-IN')}</span>
                  </div>
                </>
              )}
              {previewInvoice.igstAmount > 0 && (
                <div className="flex justify-between text-slate-600 text-[11px]">
                  <span>IGST (18%):</span>
                  <span>₹{previewInvoice.igstAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm pt-2 border-t text-brand-700">
                <span>Total Invoice Value:</span>
                <span>₹{previewInvoice.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-2 border-t">
              <Button variant="outline" onClick={() => setPreviewInvoice(null)}>Close</Button>
              <Button variant="primary" icon={<Printer className="w-3.5 h-3.5" />} onClick={handlePrintPdf}>
                Print PDF Invoice
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Create Invoice Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Generate GST Tax Invoice"
        subtitle="Calculates CGST/SGST or IGST based on vendor and client state codes"
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Client *</label>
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
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Line Item Description</label>
            <input
              type="text"
              required
              value={itemDescription}
              onChange={(e) => setItemDescription(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">HSN / SAC Code</label>
              <input
                type="text"
                value={hsnSac}
                onChange={(e) => setHsnSac(e.target.value)}
                placeholder="998314"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Subtotal Amount (INR) *</label>
              <input
                type="number"
                required
                value={unitPrice}
                onChange={(e) => setUnitPrice(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={applyTds}
              onChange={(e) => setApplyTds(e.target.checked)}
              className="rounded text-brand-600"
            />
            <span>Apply 10% TDS Deduction (Section 194J)</span>
          </label>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Generate & Dispatch Invoice
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

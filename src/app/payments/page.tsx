'use client';

import React, { useState } from 'react';
import { useTenant } from '@/lib/tenant-context';
import { erpStore } from '@/lib/db';
import { PaymentMethod } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { CreditCard, Plus, CheckCircle2, ArrowRight } from 'lucide-react';

export default function PaymentsPage() {
  const { activeTenant, activeUser } = useTenant();
  const tenantId = activeTenant?.id || 'tenant-demo';

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [invoiceId, setInvoiceId] = useState('');
  const [amount, setAmount] = useState<number>(500000);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [transactionRef, setTransactionRef] = useState(`NEFT-HDFC${Date.now().toString().slice(-6)}`);

  const invoices = erpStore.getInvoices(tenantId, activeUser.role, activeUser.clientId);
  const payments = erpStore.getPayments(tenantId, activeUser.role, activeUser.clientId);

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceId) return;

    erpStore.recordPayment(
      tenantId,
      {
        invoiceId,
        amount: Number(amount),
        paymentDate: new Date().toISOString().split('T')[0],
        paymentMethod,
        transactionRef,
        notes: 'Manual remittance entry'
      },
      activeUser
    );

    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Payment Ledger & Receipts</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Log financial collections, track NEFT/RTGS transaction IDs, and verify payment receipts.
          </p>
        </div>
        {activeUser.role !== 'client' && (
          <Button 
            variant="primary" 
            size="sm" 
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              if (invoices.length > 0) setInvoiceId(invoices[0].id);
              setIsAddModalOpen(true);
            }}
          >
            Record Payment
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {payments.map(pay => (
          <Card key={pay.id} className="p-4 flex items-center justify-between text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-slate-100">{pay.clientName}</span>
                <Badge variant="green" size="sm">Paid</Badge>
              </div>
              <div className="text-[11px] text-slate-500">
                Invoice: <span className="font-mono font-semibold">{pay.invoiceNumber}</span> • Method: <span className="capitalize">{pay.paymentMethod.replace('_', ' ')}</span>
              </div>
              <div className="text-[10px] text-slate-400 font-mono">
                Ref: {pay.transactionRef} • Date: {pay.paymentDate}
              </div>
            </div>

            <div className="text-right">
              <div className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                ₹{pay.amount.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] text-slate-400">Verified</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Record Payment Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Record Payment Receipt"
        subtitle="Log manual bank transfer or online gateway payment against open invoice"
      >
        <form onSubmit={handleRecordPayment} className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Select Invoice *</label>
            <select
              required
              value={invoiceId}
              onChange={(e) => {
                setInvoiceId(e.target.value);
                const inv = invoices.find(i => i.id === e.target.value);
                if (inv) setAmount(inv.totalAmount);
              }}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
            >
              {invoices.map(i => (
                <option key={i.id} value={i.id}>
                  {i.invoiceNumber} — {i.clientName} (₹{i.totalAmount.toLocaleString('en-IN')})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Amount Received (INR) *</label>
              <input
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              >
                <option value="bank_transfer">Bank Transfer (NEFT/RTGS)</option>
                <option value="razorpay">Razorpay Gateway</option>
                <option value="stripe">Stripe</option>
                <option value="check">Check / Cheque</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Transaction Reference No *</label>
            <input
              type="text"
              required
              value={transactionRef}
              onChange={(e) => setTransactionRef(e.target.value)}
              placeholder="e.g. UTR / NEFT reference number"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-mono"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Payment Record
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

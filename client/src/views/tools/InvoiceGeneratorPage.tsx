'use client';

import React, { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxPercent: number;
}

type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

const CURRENCIES: Record<CurrencyCode, { symbol: string; label: string }> = {
  INR: { symbol: '₹', label: 'INR (₹)' },
  USD: { symbol: '$', label: 'USD ($)' },
  EUR: { symbol: '€', label: 'EUR (€)' },
  GBP: { symbol: '£', label: 'GBP (£)' },
};

export const InvoiceGeneratorPage: React.FC = () => {

  // Invoice Meta
  const [invoiceNumber, setInvoiceNumber] = useState('INV-2026-001');
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [notes, setNotes] = useState('Thank you for your business. Please remit payment by the due date.');
  const [paymentDetails, setPaymentDetails] = useState('Bank Transfer / UPI:\nAccount: 1234567890\nIFSC/SWIFT: ABCD0123456');

  // Business Information
  const [businessName, setBusinessName] = useState('Acme Studio');
  const [businessEmail, setBusinessEmail] = useState('billing@acmestudio.com');
  const [businessPhone, setBusinessPhone] = useState('+91 98765 43210');
  const [businessAddress, setBusinessAddress] = useState('100 Innovation Park, Tech Corridor, Bangalore 560001');
  const [businessTaxId, setBusinessTaxId] = useState('GSTIN: 29AAAAA0000A1Z5');

  // Customer Information
  const [clientName, setClientName] = useState('Global Enterprises');
  const [clientEmail, setClientEmail] = useState('accounts@globalenterprises.com');
  const [clientAddress, setClientAddress] = useState('45 Corporate Boulevard, Suite 300, Mumbai 400001');
  const [clientTaxId, setClientTaxId] = useState('GSTIN: 27BBBBB1111B2Z6');

  // Line Items
  const [items, setItems] = useState<LineItem[]>([
    {
      id: 'item-1',
      description: 'Web Application Design & Architecture',
      quantity: 1,
      unitPrice: 45000,
      taxPercent: 18,
    },
    {
      id: 'item-2',
      description: 'Frontend Implementation & System Testing',
      quantity: 40,
      unitPrice: 1200,
      taxPercent: 18,
    },
  ]);

  // Calculations
  const calculations = useMemo(() => {
    let subtotal = 0;
    let totalTax = 0;

    items.forEach((item) => {
      const lineTotal = item.quantity * item.unitPrice;
      const lineTax = lineTotal * (item.taxPercent / 100);
      subtotal += lineTotal;
      totalTax += lineTax;
    });

    const discountAmount = subtotal * (discountPercent / 100);
    const taxableAfterDiscount = Math.max(0, subtotal - discountAmount);
    // Proportional tax adjustment after discount
    const adjustedTax = subtotal > 0 ? totalTax * (taxableAfterDiscount / subtotal) : 0;
    const grandTotal = taxableAfterDiscount + adjustedTax;

    return {
      subtotal,
      discountAmount,
      totalTax: adjustedTax,
      grandTotal,
    };
  }, [items, discountPercent]);

  const handleAddItem = () => {
    const newItem: LineItem = {
      id: Math.random().toString(36).substring(2, 9),
      description: 'New Service / Item',
      quantity: 1,
      unitPrice: 1000,
      taxPercent: 18,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleUpdateItem = (id: string, field: keyof LineItem, val: unknown) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: val } : i))
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const formatCurr = (amount: number) => {
    const symbol = CURRENCIES[currency].symbol;
    return `${symbol} ${amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  return (
    <>
      <SEOHead
        title="Invoice Generator — Free Commercial Invoice Creator with PDF Export"
        description="Create professional itemized invoices with automatic tax, discounts, INR and multi-currency formatting, and instant print/PDF export."
        canonical="/tools/invoice-generator"
        breadcrumbs={[
          { label: 'Explore Tools', href: '/tools' },
          { label: 'Invoice Generator' },
        ]}
      />

      <div className="max-w-6xl 2xl:max-w-7xl 3xl:max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        {/* Screen Header (Hidden on print) */}
        <div className="print:hidden">
          <Breadcrumbs
            items={[
              { label: 'Explore Tools', href: '/tools' },
              { label: 'Invoice Generator' },
            ]}
          />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono uppercase tracking-wider text-text-muted bg-surface px-2.5 py-1 rounded-md border border-border">
                  Business
                </span>
                <Badge variant="subtle">Client-Side &amp; Print-Ready</Badge>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Invoice Generator
              </h1>
              <p className="text-sm sm:text-base text-text-secondary mt-1.5 max-w-xl">
                Create clean, itemized commercial invoices with automatic totals and instant PDF print export.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handlePrint}
                rightIcon={<Printer className="w-4 h-4" />}
              >
                Print / Save PDF
              </Button>
            </div>
          </div>
        </div>

        {/* INVOICE WORKSPACE (Live Editable Paper Preview) */}
        <div className="bg-surface rounded-2xl border border-border p-6 sm:p-12 shadow-luxury print:bg-white print:text-black print:border-none print:p-0 print:shadow-none print:m-0">
          {/* Top Bar: Sender Info & Invoice Title */}
          <div className="flex flex-col md:flex-row items-start justify-between gap-8 pb-8 border-b border-border print:border-neutral-300">
            <div className="space-y-2 max-w-sm">
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Your Business Name"
                className="text-2xl sm:text-3xl font-extrabold text-white print:text-black bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1 -ml-1 w-full"
              />
              <input
                type="text"
                value={businessTaxId}
                onChange={(e) => setBusinessTaxId(e.target.value)}
                placeholder="Tax / GST Number"
                className="text-xs text-text-secondary print:text-neutral-600 font-mono bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1 -ml-1 w-full"
              />
              <textarea
                rows={2}
                value={businessAddress}
                onChange={(e) => setBusinessAddress(e.target.value)}
                placeholder="Business Address"
                className="text-xs text-text-secondary print:text-neutral-600 bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1 -ml-1 w-full resize-none"
              />
              <div className="flex gap-4 text-xs text-text-muted print:text-neutral-600">
                <input
                  type="email"
                  value={businessEmail}
                  onChange={(e) => setBusinessEmail(e.target.value)}
                  placeholder="billing@email.com"
                  className="bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1 -ml-1"
                />
                <input
                  type="text"
                  value={businessPhone}
                  onChange={(e) => setBusinessPhone(e.target.value)}
                  placeholder="+91 Phone"
                  className="bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1 -ml-1"
                />
              </div>
            </div>

            {/* Right Meta Column */}
            <div className="flex flex-col items-start md:items-end space-y-2">
              <span className="text-3xl font-black text-white print:text-black tracking-tight">
                INVOICE
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-text-muted print:text-neutral-500">Invoice #:</span>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="text-sm font-mono font-bold text-white print:text-black bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1 text-right"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-text-muted print:text-neutral-500">Date:</span>
                <input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="text-xs font-mono text-text-secondary print:text-black bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-text-muted print:text-neutral-500">Due Date:</span>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="text-xs font-mono text-text-secondary print:text-black bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1"
                />
              </div>
              <div className="print:hidden pt-1 flex items-center gap-2">
                <span className="text-xs text-text-muted">Currency:</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="bg-surface-elevated text-xs text-white px-2 py-1 rounded border border-border outline-none font-mono"
                >
                  {Object.entries(CURRENCIES).map(([code, c]) => (
                    <option key={code} value={code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Billed To Section */}
          <div className="py-6 border-b border-border print:border-neutral-300">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted print:text-neutral-500 block mb-2">
              Billed To
            </span>
            <div className="max-w-md space-y-1">
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Client Name / Organization"
                className="text-base font-bold text-white print:text-black bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1 -ml-1 w-full"
              />
              <input
                type="text"
                value={clientTaxId}
                onChange={(e) => setClientTaxId(e.target.value)}
                placeholder="Client Tax ID / GSTIN"
                className="text-xs font-mono text-text-secondary print:text-neutral-600 bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1 -ml-1 w-full"
              />
              <textarea
                rows={2}
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
                placeholder="Client Address"
                className="text-xs text-text-secondary print:text-neutral-600 bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1 -ml-1 w-full resize-none"
              />
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="client@company.com"
                className="text-xs text-text-muted print:text-neutral-600 bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1 -ml-1 w-full"
              />
            </div>
          </div>

          {/* Line Items Table */}
          <div className="py-6 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border print:border-neutral-300 text-text-muted print:text-neutral-500 font-mono uppercase text-[11px]">
                  <th className="pb-3 w-[45%]">Item Description</th>
                  <th className="pb-3 text-right w-[15%]">Qty</th>
                  <th className="pb-3 text-right w-[15%]">Rate</th>
                  <th className="pb-3 text-right w-[10%]">Tax %</th>
                  <th className="pb-3 text-right w-[15%]">Amount</th>
                  <th className="pb-3 text-right w-[5%] print:hidden"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 print:divide-neutral-200">
                {items.map((item) => {
                  const lineTotal = item.quantity * item.unitPrice;
                  return (
                    <tr key={item.id} className="group">
                      <td className="py-3 pr-2">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                          placeholder="Item or service description"
                          className="w-full bg-transparent text-white print:text-black font-medium border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1.5 py-1"
                        />
                      </td>
                      <td className="py-3 px-2 text-right">
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            handleUpdateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)
                          }
                          className="w-16 bg-transparent text-white print:text-black font-mono border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1.5 py-1 text-right"
                        />
                      </td>
                      <td className="py-3 px-2 text-right">
                        <input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) =>
                            handleUpdateItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)
                          }
                          className="w-24 bg-transparent text-white print:text-black font-mono border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1.5 py-1 text-right"
                        />
                      </td>
                      <td className="py-3 px-2 text-right">
                        <input
                          type="number"
                          value={item.taxPercent}
                          onChange={(e) =>
                            handleUpdateItem(item.id, 'taxPercent', parseFloat(e.target.value) || 0)
                          }
                          className="w-14 bg-transparent text-text-secondary print:text-neutral-700 font-mono border-none outline-none focus:ring-1 focus:ring-white/20 rounded px-1.5 py-1 text-right"
                        />
                      </td>
                      <td className="py-3 pl-2 text-right font-mono font-bold text-white print:text-black">
                        {formatCurr(lineTotal)}
                      </td>
                      <td className="py-3 pl-2 text-right print:hidden">
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="p-1 text-text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Remove row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Add Row Button (Hidden on print) */}
            <div className="mt-3 print:hidden">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleAddItem}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                Add Line Item
              </Button>
            </div>
          </div>

          {/* Bottom Section: Notes & Summary Totals */}
          <div className="pt-6 border-t border-border print:border-neutral-300 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {/* Notes & Payment Info */}
            <div className="space-y-4">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted print:text-neutral-500 block mb-1">
                  Terms &amp; Notes
                </span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-xs text-text-secondary print:text-neutral-700 bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded p-1.5 resize-none"
                />
              </div>

              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted print:text-neutral-500 block mb-1">
                  Payment Instructions
                </span>
                <textarea
                  rows={2}
                  value={paymentDetails}
                  onChange={(e) => setPaymentDetails(e.target.value)}
                  className="w-full text-xs font-mono text-text-secondary print:text-neutral-700 bg-transparent border-none outline-none focus:ring-1 focus:ring-white/20 rounded p-1.5 resize-none"
                />
              </div>
            </div>

            {/* Summary Totals Table */}
            <div className="space-y-2.5 bg-surface-elevated print:bg-neutral-50 p-5 rounded-xl border border-border print:border-neutral-300">
              <div className="flex justify-between text-xs text-text-secondary print:text-neutral-600">
                <span>Subtotal</span>
                <span className="font-mono">{formatCurr(calculations.subtotal)}</span>
              </div>

              <div className="flex items-center justify-between text-xs text-text-secondary print:text-neutral-600">
                <div className="flex items-center gap-1.5">
                  <span>Discount</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(parseFloat(e.target.value) || 0)}
                    className="w-12 bg-surface text-center text-white print:text-black font-mono text-xs px-1 py-0.5 rounded border border-border print:border-neutral-300"
                  />
                  <span>%</span>
                </div>
                <span className="font-mono text-red-400 print:text-red-600">
                  -{formatCurr(calculations.discountAmount)}
                </span>
              </div>

              <div className="flex justify-between text-xs text-text-secondary print:text-neutral-600">
                <span>Tax Estimated</span>
                <span className="font-mono">{formatCurr(calculations.totalTax)}</span>
              </div>

              <div className="pt-3 border-t border-border print:border-neutral-300 flex justify-between items-baseline">
                <span className="text-sm font-bold text-white print:text-black">Grand Total</span>
                <span className="text-xl font-mono font-black text-white print:text-black">
                  {formatCurr(calculations.grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Screen footer notice */}
        <div className="mt-8 print:hidden p-4 rounded-xl bg-surface border border-border flex items-center justify-between text-xs text-text-muted">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Invoice details stay strictly in your browser session. Never saved remotely.</span>
          </div>
          <span className="text-text-secondary">EmityGate Commerce Architecture</span>
        </div>
      </div>
    </>
  );
};

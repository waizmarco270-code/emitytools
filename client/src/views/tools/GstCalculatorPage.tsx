'use client';

import React, { useState, useMemo } from 'react';
import {
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { useToast } from '../../components/common/Toast';

type GstMode = 'exclusive' | 'inclusive';
type SupplyType = 'intra' | 'inter';

const GST_SLABS = [
  { label: '0.25%', rate: 0.25, desc: 'Cut & polished stones' },
  { label: '3%', rate: 3, desc: 'Gold, silver, precious jewelry' },
  { label: '5%', rate: 5, desc: 'Household essentials, packaged food' },
  { label: '12%', rate: 12, desc: 'Computers, processed food' },
  { label: '18%', rate: 18, desc: 'Software, IT services, enterprise' },
  { label: '28%', rate: 28, desc: 'Automobiles, luxury & sin goods' },
];

export const GstCalculatorPage: React.FC = () => {
  const { success } = useToast();
  const [mode, setMode] = useState<GstMode>('exclusive');
  const [supplyType, setSupplyType] = useState<SupplyType>('intra');
  const [amountInput, setAmountInput] = useState<string>('10000');
  const [selectedRate, setSelectedRate] = useState<number>(18);
  const [isCustomRate, setIsCustomRate] = useState<boolean>(false);
  const [customRateInput, setCustomRateInput] = useState<string>('18');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const effectiveRate = useMemo(() => {
    if (isCustomRate) {
      const parsed = parseFloat(customRateInput);
      return isNaN(parsed) || parsed < 0 ? 0 : parsed;
    }
    return selectedRate;
  }, [isCustomRate, customRateInput, selectedRate]);

  const calculations = useMemo(() => {
    const rawAmount = parseFloat(amountInput) || 0;
    const rate = effectiveRate;

    let taxableAmount = 0;
    let gstAmount = 0;
    let totalAmount = 0;

    if (mode === 'exclusive') {
      // Amount is Taxable base, add GST
      taxableAmount = rawAmount;
      gstAmount = (rawAmount * rate) / 100;
      totalAmount = taxableAmount + gstAmount;
    } else {
      // Amount is Gross (GST inclusive), extract base and tax
      totalAmount = rawAmount;
      taxableAmount = rawAmount / (1 + rate / 100);
      gstAmount = totalAmount - taxableAmount;
    }

    const cgst = supplyType === 'intra' ? gstAmount / 2 : 0;
    const sgst = supplyType === 'intra' ? gstAmount / 2 : 0;
    const igst = supplyType === 'inter' ? gstAmount : 0;

    return {
      taxableAmount,
      gstAmount,
      totalAmount,
      cgst,
      sgst,
      igst,
      rate,
    };
  }, [amountInput, effectiveRate, mode, supplyType]);

  const formatINR = (val: number) => {
    return `₹ ${val.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const handleCopySummary = async () => {
    const text = [
      `GST Calculation Summary (${mode.toUpperCase()} MODE)`,
      `Rate: ${effectiveRate}%`,
      `Taxable Base: ${formatINR(calculations.taxableAmount)}`,
      `Total GST: ${formatINR(calculations.gstAmount)}`,
      supplyType === 'intra'
        ? `CGST (${effectiveRate / 2}%): ${formatINR(calculations.cgst)}\nSGST (${effectiveRate / 2}%): ${formatINR(calculations.sgst)}`
        : `IGST (${effectiveRate}%): ${formatINR(calculations.igst)}`,
      `Total Amount: ${formatINR(calculations.totalAmount)}`,
    ].join('\n');

    await navigator.clipboard.writeText(text);
    setIsCopied(true);
    success('GST breakdown copied to clipboard!');
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <>
      <SEOHead
        title="GST Calculator — Accurate Inclusive & Exclusive GST with CGST, SGST & IGST"
        description="Calculate GST inclusive and exclusive amounts online. Breakdown CGST/SGST splits, IGST, official 5%, 12%, 18%, 28% tax slabs, and instant breakdown copy."
        canonical="/tools/gst-calculator"
        breadcrumbs={[
          { label: 'Explore Tools', href: '/tools' },
          { label: 'GST Calculator' },
        ]}
      />

      <div className="max-w-5xl 2xl:max-w-6xl 3xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: 'Explore Tools', href: '/tools' },
            { label: 'GST Calculator' },
          ]}
        />

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted bg-surface px-2.5 py-1 rounded-md border border-border">
              Finance
            </span>
            <Badge variant="subtle">Official Indian GST Standards</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            GST Calculator
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-1.5 max-w-2xl leading-relaxed">
            Compute GST-inclusive and exclusive figures with instantaneous intra-state (CGST + SGST) and inter-state (IGST) tax distribution.
          </p>
        </div>

        {/* Workspace: 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <Card variant="elevated" padding="lg">
              {/* Mode Toggle: Exclusive vs Inclusive */}
              <div className="mb-6">
                <label className="text-xs font-mono uppercase tracking-wider text-text-muted block mb-2">
                  Calculation Method
                </label>
                <div className="grid grid-cols-2 gap-2 bg-surface p-1 rounded-xl border border-border">
                  <button
                    type="button"
                    onClick={() => setMode('exclusive')}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                      mode === 'exclusive'
                        ? 'bg-white text-black shadow-sm'
                        : 'text-text-secondary hover:text-white'
                    }`}
                  >
                    GST Exclusive (Add Tax)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('inclusive')}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                      mode === 'inclusive'
                        ? 'bg-white text-black shadow-sm'
                        : 'text-text-secondary hover:text-white'
                    }`}
                  >
                    GST Inclusive (Extract Tax)
                  </button>
                </div>
              </div>

              {/* Amount Input */}
              <div className="mb-6">
                <label className="text-xs font-semibold text-white block mb-1.5">
                  {mode === 'exclusive' ? 'Base / Taxable Amount (₹) *' : 'Gross / Total Amount (₹) *'}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 font-bold text-text-muted text-base">₹</span>
                  <input
                    type="number"
                    min={0}
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    placeholder="e.g. 10000"
                    className="w-full bg-surface text-lg font-bold text-white pl-9 pr-4 py-2.5 rounded-xl border border-border focus:border-white/40 outline-none font-mono"
                  />
                </div>
              </div>

              {/* GST Slab Rates Selection */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-text-muted">
                    GST Rate (% Slab)
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsCustomRate(!isCustomRate)}
                    className="text-xs text-text-secondary hover:text-white underline"
                  >
                    {isCustomRate ? 'Use Standard Slabs' : 'Custom Rate'}
                  </button>
                </div>

                {!isCustomRate ? (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {GST_SLABS.map((slab) => (
                      <button
                        key={slab.rate}
                        type="button"
                        onClick={() => setSelectedRate(slab.rate)}
                        className={`py-2 px-1 text-center rounded-xl border transition-all text-xs font-mono ${
                          selectedRate === slab.rate
                            ? 'border-white bg-white/[0.08] text-white font-bold shadow-luxury'
                            : 'border-border bg-surface text-text-secondary hover:border-border-hover'
                        }`}
                      >
                        {slab.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step={0.01}
                      min={0}
                      max={100}
                      value={customRateInput}
                      onChange={(e) => setCustomRateInput(e.target.value)}
                      placeholder="Custom %"
                      className="w-32 bg-surface text-sm font-mono text-white px-3 py-2 rounded-lg border border-border outline-none focus:border-white/40"
                    />
                    <span className="text-xs text-text-muted font-mono">% Custom GST Rate</span>
                  </div>
                )}
              </div>

              {/* Supply Type: Intra vs Inter State */}
              <div>
                <label className="text-xs font-mono uppercase tracking-wider text-text-muted block mb-2">
                  Transaction Supply Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSupplyType('intra')}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      supplyType === 'intra'
                        ? 'border-white bg-white/[0.06] text-white'
                        : 'border-border bg-surface text-text-secondary hover:border-border-hover'
                    }`}
                  >
                    <span className="text-xs font-bold block text-white">Intra-State</span>
                    <span className="text-[11px] text-text-muted mt-0.5 block">
                      Same State (CGST + SGST 50/50 split)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSupplyType('inter')}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      supplyType === 'inter'
                        ? 'border-white bg-white/[0.06] text-white'
                        : 'border-border bg-surface text-text-secondary hover:border-border-hover'
                    }`}
                  >
                    <span className="text-xs font-bold block text-white">Inter-State</span>
                    <span className="text-[11px] text-text-muted mt-0.5 block">
                      Outside State (IGST 100%)
                    </span>
                  </button>
                </div>
              </div>
            </Card>

            {/* Step-by-Step Mathematical Formula Explanation */}
            <Card variant="default" padding="md">
              <h3 className="text-xs font-mono uppercase tracking-wider text-text-muted mb-3">
                Computation Formula
              </h3>
              {mode === 'exclusive' ? (
                <div className="text-xs text-text-secondary space-y-1.5 leading-relaxed font-mono">
                  <p>• GST Amount = (Base Amount × GST Rate) ÷ 100</p>
                  <p className="text-white">
                    = ({formatINR(calculations.taxableAmount)} × {effectiveRate}%) ÷ 100 ={' '}
                    {formatINR(calculations.gstAmount)}
                  </p>
                  <p>• Total Amount = Base Amount + GST Amount</p>
                  <p className="text-white font-bold">
                    = {formatINR(calculations.taxableAmount)} + {formatINR(calculations.gstAmount)} ={' '}
                    {formatINR(calculations.totalAmount)}
                  </p>
                </div>
              ) : (
                <div className="text-xs text-text-secondary space-y-1.5 leading-relaxed font-mono">
                  <p>• Base Amount = Total Amount ÷ (1 + GST Rate / 100)</p>
                  <p className="text-white">
                    = {formatINR(calculations.totalAmount)} ÷ (1 + {effectiveRate / 100}) ={' '}
                    {formatINR(calculations.taxableAmount)}
                  </p>
                  <p>• GST Extracted = Total Amount - Base Amount</p>
                  <p className="text-white font-bold">
                    = {formatINR(calculations.totalAmount)} - {formatINR(calculations.taxableAmount)} ={' '}
                    {formatINR(calculations.gstAmount)}
                  </p>
                </div>
              )}
            </Card>
          </div>

          {/* Right Results Breakdown Column (5 cols) */}
          <div className="lg:col-span-5 space-y-4 sticky top-24">
            <Card variant="elevated" padding="lg">
              <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
                  Tax Breakdown ({effectiveRate}%)
                </span>
                <Badge variant="subtle" size="sm">
                  {supplyType === 'intra' ? 'CGST + SGST' : 'IGST'}
                </Badge>
              </div>

              {/* Result Metrics */}
              <div className="space-y-3.5">
                <div className="flex justify-between items-center text-xs text-text-secondary">
                  <span>Net Taxable Base</span>
                  <span className="font-mono text-sm font-semibold text-white">
                    {formatINR(calculations.taxableAmount)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs text-text-secondary">
                  <span>Total GST ({effectiveRate}%)</span>
                  <span className="font-mono text-sm font-bold text-emerald-400">
                    +{formatINR(calculations.gstAmount)}
                  </span>
                </div>

                {/* Split details */}
                {supplyType === 'intra' ? (
                  <div className="p-3 rounded-lg bg-surface border border-border/80 space-y-2 text-xs">
                    <div className="flex justify-between items-center text-text-muted">
                      <span>Central GST (CGST - {effectiveRate / 2}%)</span>
                      <span className="font-mono text-white">{formatINR(calculations.cgst)}</span>
                    </div>
                    <div className="flex justify-between items-center text-text-muted">
                      <span>State GST (SGST - {effectiveRate / 2}%)</span>
                      <span className="font-mono text-white">{formatINR(calculations.sgst)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-surface border border-border/80 text-xs flex justify-between items-center text-text-muted">
                    <span>Integrated GST (IGST - {effectiveRate}%)</span>
                    <span className="font-mono text-white">{formatINR(calculations.igst)}</span>
                  </div>
                )}

                {/* Final Total Amount */}
                <div className="pt-4 border-t border-border flex justify-between items-baseline">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-wider text-text-muted block">
                      Total Invoice Value
                    </span>
                    <span className="text-xs text-text-secondary">Base + Taxes</span>
                  </div>
                  <span className="text-2xl font-black font-mono text-white">
                    {formatINR(calculations.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  className="w-full"
                  onClick={handleCopySummary}
                  leftIcon={isCopied ? <Check className="w-4 h-4 text-black" /> : <Copy className="w-4 h-4" />}
                >
                  {isCopied ? 'Summary Copied' : 'Copy Breakdown'}
                </Button>
              </div>
            </Card>

            <div className="p-4 rounded-xl bg-surface border border-border flex items-center gap-2.5 text-xs text-text-muted">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Calculated locally with floating-point rounding precision.</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

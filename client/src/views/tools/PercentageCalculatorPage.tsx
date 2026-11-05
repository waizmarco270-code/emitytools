'use client';

import React, { useState, useMemo } from 'react';
import {
  Calculator,
  Percent,
  Copy,
  Check,
  ShieldCheck,
  ArrowRight,
  TrendingUp,
  Tag,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { useToast } from '../../components/common/Toast';

type PercentageMode = 'percentage-of' | 'increase-decrease' | 'difference' | 'discount' | 'what-percent';

export const PercentageCalculatorPage: React.FC = () => {
  const { success } = useToast();
  const [activeTab, setActiveTab] = useState<PercentageMode>('percentage-of');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Mode 1: What is X% of Y?
  const [m1Percent, setM1Percent] = useState<string>('15');
  const [m1Value, setM1Value] = useState<string>('2400');

  // Mode 2: Percentage Increase / Decrease
  const [m2From, setM2From] = useState<string>('50');
  const [m2To, setM2To] = useState<string>('75');

  // Mode 3: Percentage Difference between X and Y
  const [m3Val1, setM3Val1] = useState<string>('120');
  const [m3Val2, setM3Val2] = useState<string>('150');

  // Mode 4: Retail Discount Calculator
  const [m4OriginalPrice, setM4OriginalPrice] = useState<string>('1999');
  const [m4DiscountPercent, setM4DiscountPercent] = useState<string>('20');
  const [m4TaxPercent, setM4TaxPercent] = useState<string>('5');

  // Mode 5: What percent is X of Y?
  const [m5Part, setM5Part] = useState<string>('45');
  const [m5Total, setM5Total] = useState<string>('300');

  // Calculation Results
  const result1 = useMemo(() => {
    const p = parseFloat(m1Percent) || 0;
    const v = parseFloat(m1Value) || 0;
    return (p * v) / 100;
  }, [m1Percent, m1Value]);

  const result2 = useMemo(() => {
    const from = parseFloat(m2From) || 0;
    const to = parseFloat(m2To) || 0;
    if (from === 0) return { changePercent: 0, isIncrease: true, diff: 0 };
    const diff = to - from;
    const changePercent = (diff / from) * 100;
    return {
      changePercent: Math.abs(changePercent),
      isIncrease: diff >= 0,
      diff,
    };
  }, [m2From, m2To]);

  const result3 = useMemo(() => {
    const v1 = parseFloat(m3Val1) || 0;
    const v2 = parseFloat(m3Val2) || 0;
    const avg = (v1 + v2) / 2;
    if (avg === 0) return 0;
    return (Math.abs(v1 - v2) / avg) * 100;
  }, [m3Val1, m3Val2]);

  const result4 = useMemo(() => {
    const price = parseFloat(m4OriginalPrice) || 0;
    const disc = parseFloat(m4DiscountPercent) || 0;
    const tax = parseFloat(m4TaxPercent) || 0;

    const discountAmount = (price * disc) / 100;
    const priceAfterDiscount = Math.max(0, price - discountAmount);
    const taxAmount = (priceAfterDiscount * tax) / 100;
    const finalPrice = priceAfterDiscount + taxAmount;

    return {
      discountAmount,
      priceAfterDiscount,
      taxAmount,
      finalPrice,
    };
  }, [m4OriginalPrice, m4DiscountPercent, m4TaxPercent]);

  const result5 = useMemo(() => {
    const part = parseFloat(m5Part) || 0;
    const total = parseFloat(m5Total) || 0;
    if (total === 0) return 0;
    return (part / total) * 100;
  }, [m5Part, m5Total]);

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setIsCopied(true);
    success('Result copied to clipboard!');
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <>
      <SEOHead
        title="Percentage Calculator — Free Online Multi-Mode Math Suite"
        description="Calculate percentages of numbers, percentage increase or decrease, percentage difference, and retail discounts with step-by-step math breakdowns."
        canonical="/tools/percentage-calculator"
        breadcrumbs={[
          { label: 'Explore Tools', href: '/tools' },
          { label: 'Percentage Calculator' },
        ]}
      />

      <div className="max-w-5xl 2xl:max-w-6xl 3xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: 'Explore Tools', href: '/tools' },
            { label: 'Percentage Calculator' },
          ]}
        />

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted bg-surface px-2.5 py-1 rounded-md border border-border">
              Finance &amp; Mathematics
            </span>
            <Badge variant="subtle">5 Calculation Modes</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Percentage Calculator
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-1.5 max-w-2xl leading-relaxed">
            Fast, zero-latency percentage calculations for finance, retail pricing, markups, and academic mathematics.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar border-b border-border">
          {[
            { id: 'percentage-of', label: 'Percentage of Value', icon: Percent },
            { id: 'increase-decrease', label: '% Increase / Decrease', icon: TrendingUp },
            { id: 'discount', label: 'Retail Discount', icon: Tag },
            { id: 'what-percent', label: 'What % is X of Y', icon: Calculator },
            { id: 'difference', label: 'Percentage Difference', icon: ArrowRight },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as PercentageMode)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all shrink-0 ${
                  active
                    ? 'bg-white text-black font-semibold shadow-sm'
                    : 'bg-surface text-text-secondary border border-border hover:border-border-hover hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* WORKSPACE AREA */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* MODE 1: Percentage of a number */}
            {activeTab === 'percentage-of' && (
              <Card variant="elevated" padding="lg">
                <h3 className="text-sm font-bold text-white mb-4">What is X% of Y?</h3>
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="w-full sm:w-1/3">
                    <label className="text-xs text-text-muted block mb-1">Percentage (%)</label>
                    <input
                      type="number"
                      value={m1Percent}
                      onChange={(e) => setM1Percent(e.target.value)}
                      className="w-full bg-surface text-white font-mono font-bold text-base px-3 py-2 rounded-lg border border-border focus:border-white/40 outline-none"
                    />
                  </div>
                  <span className="text-text-muted text-sm pt-4 hidden sm:block">% of</span>
                  <div className="w-full sm:w-2/3">
                    <label className="text-xs text-text-muted block mb-1">Base Number</label>
                    <input
                      type="number"
                      value={m1Value}
                      onChange={(e) => setM1Value(e.target.value)}
                      className="w-full bg-surface text-white font-mono font-bold text-base px-3 py-2 rounded-lg border border-border focus:border-white/40 outline-none"
                    />
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border text-xs text-text-muted font-mono leading-relaxed">
                  <strong>Formula:</strong> (Percentage × Number) ÷ 100 = ({m1Percent} × {m1Value}) ÷ 100
                </div>
              </Card>
            )}

            {/* MODE 2: Percentage Increase / Decrease */}
            {activeTab === 'increase-decrease' && (
              <Card variant="elevated" padding="lg">
                <h3 className="text-sm font-bold text-white mb-4">Percentage Increase or Decrease</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-text-muted block mb-1">Initial / Starting Value</label>
                    <input
                      type="number"
                      value={m2From}
                      onChange={(e) => setM2From(e.target.value)}
                      className="w-full bg-surface text-white font-mono font-bold text-base px-3 py-2 rounded-lg border border-border focus:border-white/40 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-text-muted block mb-1">Final / New Value</label>
                    <input
                      type="number"
                      value={m2To}
                      onChange={(e) => setM2To(e.target.value)}
                      className="w-full bg-surface text-white font-mono font-bold text-base px-3 py-2 rounded-lg border border-border focus:border-white/40 outline-none"
                    />
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border text-xs text-text-muted font-mono leading-relaxed">
                  <strong>Formula:</strong> |(Final - Initial)| ÷ Initial × 100 = |({m2To} - {m2From})| ÷ {m2From} × 100
                </div>
              </Card>
            )}

            {/* MODE 3: Percentage Difference */}
            {activeTab === 'difference' && (
              <Card variant="elevated" padding="lg">
                <h3 className="text-sm font-bold text-white mb-4">Percentage Difference Between Two Values</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-text-muted block mb-1">First Value (V1)</label>
                    <input
                      type="number"
                      value={m3Val1}
                      onChange={(e) => setM3Val1(e.target.value)}
                      className="w-full bg-surface text-white font-mono font-bold text-base px-3 py-2 rounded-lg border border-border focus:border-white/40 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-text-muted block mb-1">Second Value (V2)</label>
                    <input
                      type="number"
                      value={m3Val2}
                      onChange={(e) => setM3Val2(e.target.value)}
                      className="w-full bg-surface text-white font-mono font-bold text-base px-3 py-2 rounded-lg border border-border focus:border-white/40 outline-none"
                    />
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border text-xs text-text-muted font-mono leading-relaxed">
                  <strong>Formula:</strong> |V1 - V2| ÷ ((V1 + V2) / 2) × 100
                </div>
              </Card>
            )}

            {/* MODE 4: Discount Calculator */}
            {activeTab === 'discount' && (
              <Card variant="elevated" padding="lg">
                <h3 className="text-sm font-bold text-white mb-4">Retail Discount &amp; Sale Price</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-text-muted block mb-1">Original Price (₹ / $)</label>
                    <input
                      type="number"
                      value={m4OriginalPrice}
                      onChange={(e) => setM4OriginalPrice(e.target.value)}
                      className="w-full bg-surface text-white font-mono font-bold text-base px-3 py-2 rounded-lg border border-border focus:border-white/40 outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-text-muted block mb-1">Discount Rate (%)</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={m4DiscountPercent}
                        onChange={(e) => setM4DiscountPercent(e.target.value)}
                        className="w-full bg-surface text-white font-mono font-bold text-base px-3 py-2 rounded-lg border border-border focus:border-white/40 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-text-muted block mb-1">Sales Tax (% optional)</label>
                      <input
                        type="number"
                        min={0}
                        value={m4TaxPercent}
                        onChange={(e) => setM4TaxPercent(e.target.value)}
                        className="w-full bg-surface text-white font-mono font-bold text-base px-3 py-2 rounded-lg border border-border focus:border-white/40 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* MODE 5: What percent is X of Y */}
            {activeTab === 'what-percent' && (
              <Card variant="elevated" padding="lg">
                <h3 className="text-sm font-bold text-white mb-4">What Percentage is X of Y?</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-text-muted block mb-1">Part Value (X)</label>
                    <input
                      type="number"
                      value={m5Part}
                      onChange={(e) => setM5Part(e.target.value)}
                      className="w-full bg-surface text-white font-mono font-bold text-base px-3 py-2 rounded-lg border border-border focus:border-white/40 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-text-muted block mb-1">Total Value (Y)</label>
                    <input
                      type="number"
                      value={m5Total}
                      onChange={(e) => setM5Total(e.target.value)}
                      className="w-full bg-surface text-white font-mono font-bold text-base px-3 py-2 rounded-lg border border-border focus:border-white/40 outline-none"
                    />
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border text-xs text-text-muted font-mono leading-relaxed">
                  <strong>Formula:</strong> (X ÷ Y) × 100 = ({m5Part} ÷ {m5Total}) × 100
                </div>
              </Card>
            )}
          </div>

          {/* Result Card Column (5 cols) */}
          <div className="lg:col-span-5 space-y-4 sticky top-24">
            <Card variant="elevated" padding="lg" className="border-emerald-500/30">
              <span className="text-xs font-mono uppercase tracking-wider text-text-muted block mb-3">
                Calculated Result
              </span>

              {/* Mode 1 Output */}
              {activeTab === 'percentage-of' && (
                <div>
                  <span className="text-3xl sm:text-4xl font-black font-mono text-white block">
                    {result1.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </span>
                  <p className="text-xs text-text-secondary mt-1">
                    {m1Percent}% of {m1Value} is <strong>{result1}</strong>.
                  </p>
                </div>
              )}

              {/* Mode 2 Output */}
              {activeTab === 'increase-decrease' && (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl sm:text-4xl font-black font-mono text-white">
                      {result2.changePercent.toFixed(2)}%
                    </span>
                    <Badge variant={result2.isIncrease ? 'glow' : 'subtle'}>
                      {result2.isIncrease ? 'Increase ↑' : 'Decrease ↓'}
                    </Badge>
                  </div>
                  <p className="text-xs text-text-secondary mt-2">
                    Net change of {result2.diff > 0 ? `+${result2.diff}` : result2.diff} from original.
                  </p>
                </div>
              )}

              {/* Mode 3 Output */}
              {activeTab === 'difference' && (
                <div>
                  <span className="text-3xl sm:text-4xl font-black font-mono text-white block">
                    {result3.toFixed(2)}%
                  </span>
                  <p className="text-xs text-text-secondary mt-1">
                    Percentage difference between {m3Val1} and {m3Val2}.
                  </p>
                </div>
              )}

              {/* Mode 4 Output */}
              {activeTab === 'discount' && (
                <div className="space-y-3">
                  <div>
                    <span className="text-xs text-text-muted block">Final Net Price</span>
                    <span className="text-3xl font-black font-mono text-emerald-400 block mt-0.5">
                      {result4.finalPrice.toFixed(2)}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface border border-border text-xs space-y-1">
                    <div className="flex justify-between text-text-secondary">
                      <span>You Save ({m4DiscountPercent}%):</span>
                      <span className="font-mono text-white">-{result4.discountAmount.toFixed(2)}</span>
                    </div>
                    {parseFloat(m4TaxPercent) > 0 && (
                      <div className="flex justify-between text-text-secondary">
                        <span>Tax ({m4TaxPercent}%):</span>
                        <span className="font-mono text-text-muted">+{result4.taxAmount.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Mode 5 Output */}
              {activeTab === 'what-percent' && (
                <div>
                  <span className="text-3xl sm:text-4xl font-black font-mono text-white block">
                    {result5.toFixed(2)}%
                  </span>
                  <p className="text-xs text-text-secondary mt-1">
                    {m5Part} is <strong>{result5.toFixed(2)}%</strong> of {m5Total}.
                  </p>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  className="w-full"
                  onClick={() => {
                    let val = '';
                    if (activeTab === 'percentage-of') val = result1.toString();
                    else if (activeTab === 'increase-decrease') val = `${result2.changePercent.toFixed(2)}%`;
                    else if (activeTab === 'difference') val = `${result3.toFixed(2)}%`;
                    else if (activeTab === 'discount') val = result4.finalPrice.toFixed(2);
                    else val = `${result5.toFixed(2)}%`;
                    handleCopy(val);
                  }}
                  leftIcon={isCopied ? <Check className="w-4 h-4 text-black" /> : <Copy className="w-4 h-4" />}
                >
                  {isCopied ? 'Result Copied' : 'Copy Result'}
                </Button>
              </div>
            </Card>

            <div className="p-4 rounded-xl bg-surface border border-border flex items-center gap-2.5 text-xs text-text-muted">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Real-time calculation computed entirely in browser memory.</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

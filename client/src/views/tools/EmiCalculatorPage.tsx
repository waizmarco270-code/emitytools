'use client';

import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { useToast } from '../../components/common/Toast';

interface AmortizationYearRow {
  year: number;
  openingBalance: number;
  principalPaid: number;
  interestPaid: number;
  totalPaid: number;
  closingBalance: number;
}

export const EmiCalculatorPage: React.FC = () => {
  const { success } = useToast();

  // Inputs
  const [loanAmount, setLoanAmount] = useState<number>(2500000); // 25 Lakhs default
  const [annualInterestRate, setAnnualInterestRate] = useState<number>(8.5); // 8.5%
  const [tenureYears, setTenureYears] = useState<number>(20); // 20 years
  const [tenureType, setTenureType] = useState<'years' | 'months'>('years');
  const [showAmortization, setShowAmortization] = useState<boolean>(true);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const calculations = useMemo(() => {
    const P = Math.max(0, loanAmount);
    const R = Math.max(0, annualInterestRate);
    const totalMonths = tenureType === 'years' ? tenureYears * 12 : tenureYears;

    if (P === 0 || totalMonths === 0) {
      return {
        monthlyEmi: 0,
        totalInterest: 0,
        totalPayment: 0,
        principalPercent: 100,
        interestPercent: 0,
        schedule: [] as AmortizationYearRow[],
      };
    }

    const r = R / 12 / 100;
    let emi = 0;

    if (r === 0) {
      emi = P / totalMonths;
    } else {
      emi = (P * r * Math.pow(1 + r, totalMonths)) / (Math.pow(1 + r, totalMonths) - 1);
    }

    const totalPayment = emi * totalMonths;
    const totalInterest = Math.max(0, totalPayment - P);

    const principalPercent = totalPayment > 0 ? (P / totalPayment) * 100 : 100;
    const interestPercent = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0;

    // Build Annual Amortization Schedule
    const schedule: AmortizationYearRow[] = [];
    let currentBalance = P;
    const totalYears = Math.ceil(totalMonths / 12);

    for (let yr = 1; yr <= totalYears; yr++) {
      const yearOpening = currentBalance;
      let yearPrincipal = 0;
      let yearInterest = 0;

      for (let m = 1; m <= 12; m++) {
        const monthIndex = (yr - 1) * 12 + m;
        if (monthIndex > totalMonths || currentBalance <= 0) break;

        const monthlyInterest = currentBalance * r;
        const monthlyPrincipal = Math.min(currentBalance, emi - monthlyInterest);

        yearInterest += monthlyInterest;
        yearPrincipal += monthlyPrincipal;
        currentBalance = Math.max(0, currentBalance - monthlyPrincipal);
      }

      schedule.push({
        year: yr,
        openingBalance: yearOpening,
        principalPaid: yearPrincipal,
        interestPaid: yearInterest,
        totalPaid: yearPrincipal + yearInterest,
        closingBalance: currentBalance,
      });

      if (currentBalance <= 0) break;
    }

    return {
      monthlyEmi: emi,
      totalInterest,
      totalPayment,
      principalPercent,
      interestPercent,
      schedule,
    };
  }, [loanAmount, annualInterestRate, tenureYears, tenureType]);

  const formatINR = (val: number) => {
    return `₹ ${val.toLocaleString('en-IN', {
      maximumFractionDigits: 0,
    })}`;
  };

  const handleCopySummary = async () => {
    const text = [
      `Loan EMI Calculation Summary`,
      `Loan Principal: ${formatINR(loanAmount)}`,
      `Interest Rate: ${annualInterestRate}% p.a.`,
      `Tenure: ${tenureYears} ${tenureType}`,
      `Monthly EMI: ${formatINR(calculations.monthlyEmi)}`,
      `Total Interest Payable: ${formatINR(calculations.totalInterest)}`,
      `Total Payment (Principal + Interest): ${formatINR(calculations.totalPayment)}`,
    ].join('\n');

    await navigator.clipboard.writeText(text);
    setIsCopied(true);
    success('Loan summary copied to clipboard!');
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <>
      <SEOHead
        title="EMI Calculator — Monthly Loan Installment & Amortization Schedule"
        description="Forecast monthly loan payments, total interest payable, and comprehensive amortization schedule for home, auto, or personal financing."
        canonical="/tools/emi-calculator"
        breadcrumbs={[
          { label: 'Explore Tools', href: '/tools' },
          { label: 'EMI Calculator' },
        ]}
      />

      <div className="max-w-6xl 2xl:max-w-7xl 3xl:max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: 'Explore Tools', href: '/tools' },
            { label: 'EMI Calculator' },
          ]}
        />

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted bg-surface px-2.5 py-1 rounded-md border border-border">
              Finance
            </span>
            <Badge variant="subtle">Interactive Amortization</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            EMI Calculator
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-1.5 max-w-2xl leading-relaxed">
            Calculate your equated monthly installment, total interest obligations, and year-by-year loan amortization schedule.
          </p>
        </div>

        {/* Two-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          {/* Controls Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <Card variant="elevated" padding="lg">
              {/* 1. Loan Amount */}
              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-white">Loan Amount</label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1.5 text-xs text-text-muted">₹</span>
                    <input
                      type="number"
                      step={50000}
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(parseFloat(e.target.value) || 0)}
                      className="bg-surface text-sm font-mono font-bold text-white pl-6 pr-3 py-1 rounded-lg border border-border w-40 text-right outline-none focus:border-white/40"
                    />
                  </div>
                </div>
                <input
                  type="range"
                  min={100000}
                  max={20000000}
                  step={50000}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(parseFloat(e.target.value))}
                  className="w-full accent-white bg-surface-elevated rounded-lg cursor-pointer h-2"
                />
                <div className="flex justify-between text-[10px] text-text-muted font-mono">
                  <span>₹ 1 Lakh</span>
                  <span>₹ 1 Crore</span>
                  <span>₹ 2 Crores</span>
                </div>
              </div>

              {/* 2. Interest Rate */}
              <div className="space-y-3 mb-6 pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-white">Interest Rate (% p.a.)</label>
                  <div className="relative">
                    <input
                      type="number"
                      step={0.1}
                      min={1}
                      max={30}
                      value={annualInterestRate}
                      onChange={(e) => setAnnualInterestRate(parseFloat(e.target.value) || 0)}
                      className="bg-surface text-sm font-mono font-bold text-white px-3 py-1 rounded-lg border border-border w-24 text-right outline-none focus:border-white/40"
                    />
                    <span className="absolute right-2 top-1.5 text-xs text-text-muted">%</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  step={0.1}
                  value={annualInterestRate}
                  onChange={(e) => setAnnualInterestRate(parseFloat(e.target.value))}
                  className="w-full accent-white bg-surface-elevated rounded-lg cursor-pointer h-2"
                />
                <div className="flex justify-between text-[10px] text-text-muted font-mono">
                  <span>5%</span>
                  <span>10%</span>
                  <span>15%</span>
                  <span>20%</span>
                </div>
              </div>

              {/* 3. Loan Tenure */}
              <div className="space-y-3 pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-white">Loan Tenure</label>
                    <div className="flex items-center text-[11px] font-mono bg-surface rounded-md border border-border p-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (tenureType === 'months') {
                            setTenureYears(Math.max(1, Math.round(tenureYears / 12)));
                            setTenureType('years');
                          }
                        }}
                        className={`px-2 py-0.5 rounded ${
                          tenureType === 'years' ? 'bg-white text-black font-bold' : 'text-text-muted'
                        }`}
                      >
                        Yr
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (tenureType === 'years') {
                            setTenureYears(tenureYears * 12);
                            setTenureType('months');
                          }
                        }}
                        className={`px-2 py-0.5 rounded ${
                          tenureType === 'months' ? 'bg-white text-black font-bold' : 'text-text-muted'
                        }`}
                      >
                        Mo
                      </button>
                    </div>
                  </div>

                  <input
                    type="number"
                    min={1}
                    max={tenureType === 'years' ? 40 : 480}
                    value={tenureYears}
                    onChange={(e) => setTenureYears(parseInt(e.target.value, 10) || 1)}
                    className="bg-surface text-sm font-mono font-bold text-white px-3 py-1 rounded-lg border border-border w-24 text-right outline-none focus:border-white/40"
                  />
                </div>
                <input
                  type="range"
                  min={1}
                  max={tenureType === 'years' ? 30 : 360}
                  step={1}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(parseInt(e.target.value, 10))}
                  className="w-full accent-white bg-surface-elevated rounded-lg cursor-pointer h-2"
                />
                <div className="flex justify-between text-[10px] text-text-muted font-mono">
                  <span>{tenureType === 'years' ? '1 Year' : '12 Months'}</span>
                  <span>{tenureType === 'years' ? '15 Years' : '180 Months'}</span>
                  <span>{tenureType === 'years' ? '30 Years' : '360 Months'}</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Summary Column (5 cols) */}
          <div className="lg:col-span-5 space-y-4 sticky top-24">
            <Card variant="elevated" padding="lg">
              {/* Highlight EMI */}
              <div className="text-center pb-6 border-b border-border">
                <span className="text-xs font-mono uppercase tracking-wider text-text-muted block mb-1">
                  Monthly Installment (EMI)
                </span>
                <span className="text-3xl sm:text-4xl font-black font-mono text-white tracking-tight">
                  {formatINR(calculations.monthlyEmi)}
                </span>
                <span className="text-[11px] text-text-muted block mt-1">per month</span>
              </div>

              {/* Repayment Breakdown */}
              <div className="py-6 space-y-3 text-xs border-b border-border">
                <div className="flex justify-between text-text-secondary">
                  <span>Principal Loan Amount:</span>
                  <span className="font-mono text-white font-semibold">
                    {formatINR(loanAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>Total Interest Payable:</span>
                  <span className="font-mono text-emerald-400 font-semibold">
                    {formatINR(calculations.totalInterest)}
                  </span>
                </div>
                <div className="flex justify-between text-text-secondary pt-2 border-t border-white/[0.06]">
                  <span className="font-bold text-white">Total Amount (Principal + Interest):</span>
                  <span className="font-mono text-sm font-bold text-white">
                    {formatINR(calculations.totalPayment)}
                  </span>
                </div>
              </div>

              {/* Visual Distribution Ratio Bar */}
              <div className="py-4">
                <div className="flex justify-between text-[11px] font-mono text-text-muted mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-white" />
                    Principal ({calculations.principalPercent.toFixed(1)}%)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Interest ({calculations.interestPercent.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-surface-elevated overflow-hidden flex border border-border">
                  <div
                    className="bg-white transition-all duration-300"
                    style={{ width: `${calculations.principalPercent}%` }}
                  />
                  <div
                    className="bg-emerald-400 transition-all duration-300"
                    style={{ width: `${calculations.interestPercent}%` }}
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  className="w-full"
                  onClick={handleCopySummary}
                  leftIcon={isCopied ? <Check className="w-4 h-4 text-black" /> : <Copy className="w-4 h-4" />}
                >
                  {isCopied ? 'Summary Copied' : 'Copy Loan Summary'}
                </Button>
              </div>
            </Card>

            <div className="p-4 rounded-xl bg-surface border border-border flex items-center gap-2.5 text-xs text-text-muted">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Standard financial amortization formula. Results computed locally.</span>
            </div>
          </div>
        </div>

        {/* Amortization Schedule Table */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Amortization Schedule (Year-by-Year)
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">
                Principal vs Interest balance across the entire loan lifecycle.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAmortization(!showAmortization)}
              className="flex items-center gap-1 text-xs text-text-secondary hover:text-white px-3 py-1.5 rounded-lg bg-surface border border-border"
            >
              <span>{showAmortization ? 'Hide Table' : 'Show Table'}</span>
              {showAmortization ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {showAmortization && (
            <Card variant="default" padding="none" className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-elevated/50 text-text-muted font-mono uppercase text-[11px]">
                    <th className="p-3.5">Year</th>
                    <th className="p-3.5 text-right">Opening Balance</th>
                    <th className="p-3.5 text-right">Principal Paid</th>
                    <th className="p-3.5 text-right">Interest Paid</th>
                    <th className="p-3.5 text-right">Total Annual Payment</th>
                    <th className="p-3.5 text-right">Closing Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-mono text-xs">
                  {calculations.schedule.map((row) => (
                    <tr key={row.year} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-3.5 text-white font-bold">Year {row.year}</td>
                      <td className="p-3.5 text-right text-text-secondary">
                        {formatINR(row.openingBalance)}
                      </td>
                      <td className="p-3.5 text-right text-white">
                        {formatINR(row.principalPaid)}
                      </td>
                      <td className="p-3.5 text-right text-emerald-400">
                        {formatINR(row.interestPaid)}
                      </td>
                      <td className="p-3.5 text-right text-text-secondary">
                        {formatINR(row.totalPaid)}
                      </td>
                      <td className="p-3.5 text-right text-white font-semibold">
                        {formatINR(row.closingBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      </div>
    </>
  );
};

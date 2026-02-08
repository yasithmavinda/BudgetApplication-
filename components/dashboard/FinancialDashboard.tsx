'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Wallet,
  TrendingUp,
  CreditCard,
  Users,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatLKR } from '@/lib/utils';
import Link from 'next/link';



import AddTransactionDialog from '@/components/ledger/AddTransactionDialog';

import ResetDataButton from '@/components/settings/ResetDataButton';
import ReportDownloadButton from '@/components/reports/ReportDownloadButton';

import { format } from 'date-fns';

interface FinancialDashboardProps {
  initialSummary: {
    netPosition: number;
    disposableIncome: number;
    totalExpense: number; // Added
    cashOnHand: number;
    totalReceivable: number;
  };
  recentTransactions: any[];
  chartData: {
    moneyFlow: { name: string; income: number; expense: number }[];
    budgetBreakdown: {
      total: number;
      categories: { name: string; value: number }[];
    };
  };
  userProfile?: { name: string; email: string } | null;
}

export default function FinancialDashboard({ initialSummary, recentTransactions, chartData, userProfile }: FinancialDashboardProps) {
  const [mounted, setMounted] = useState(false);
  const [transactionOpen, setTransactionOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const router = useRouter();

  // Fix for Recharts hydration mismatch in Next.js
  useEffect(() => {
    setMounted(true);
  }, []);

  const summary = initialSummary;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 p-2">
      {/* FinSet Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <div className="flex items-center gap-4 mb-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
              Welcome back, {userProfile?.name?.split(' ')[0] || 'User'}!
            </h1>
            <ResetDataButton />
          </div>
          <p className="text-muted-foreground">It is the best time to manage your finances</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-card rounded-2xl p-1 pr-4 shadow-sm">
            <div className="p-2 bg-indigo-50 rounded-xl">
              <Users className="h-5 w-5 text-indigo-600" />
            </div>
            <span className="text-sm font-medium text-foreground">This month</span>
          </div>

          <ReportDownloadButton summary={initialSummary} transactions={recentTransactions} />

          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-12 px-6 shadow-lg shadow-indigo-200" onClick={() => { setTransactionType('EXPENSE'); setTransactionOpen(true); }}>
            + Add Transaction
          </Button>

          <AddTransactionDialog
            open={transactionOpen}
            onOpenChange={setTransactionOpen}
            defaultType={transactionType}
          />
        </div>
      </div>

      {/* Balance Engine Cards (FinSet Style) */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

        {/* Wallet Balance (Cash) */}
        <Card className="bg-card rounded-[2rem] border-0 shadow-sm p-2">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="font-bold text-muted-foreground">Wallet Balance</div>
              <div className="h-8 w-8 rounded-full border flex items-center justify-center">
                <Wallet className="h-4 w-4 text-gray-400" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-foreground mb-4">
              {formatLKR(summary.cashOnHand)}
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full text-xs font-bold flex items-center">
                <ArrowUpRight className="h-3 w-3 mr-1" /> Available
              </div>
              <span className="text-xs text-muted-foreground">to spend</span>
            </div>
          </CardContent>
        </Card>

        {/* Total Income */}
        <Card className="bg-card rounded-[2rem] border-0 shadow-sm p-2">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="font-bold text-muted-foreground">Total Income</div>
              <div className="h-8 w-8 rounded-full border flex items-center justify-center">
                <ArrowUpRight className="h-4 w-4 text-gray-400" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-foreground mb-4">
              {formatLKR(summary.disposableIncome)}
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full text-xs font-bold flex items-center">
                <ArrowUpRight className="h-3 w-3 mr-1" /> +100%
              </div>
              <span className="text-xs text-muted-foreground">inflows</span>
            </div>
          </CardContent>
        </Card>

        {/* Total Expenses */}
        <Card className="bg-card rounded-[2rem] border-0 shadow-sm p-2">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="font-bold text-muted-foreground">Total Expenses</div>
              <div className="h-8 w-8 rounded-full border flex items-center justify-center">
                <ArrowDownLeft className="h-4 w-4 text-gray-400" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-foreground mb-4">
              {formatLKR(summary.totalExpense)}
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-red-50 text-red-500 px-2 py-1 rounded-full text-xs font-bold flex items-center">
                <ArrowDownLeft className="h-3 w-3 mr-1" /> Outflow
              </div>
              <span className="text-xs text-muted-foreground">this month</span>
            </div>
          </CardContent>
        </Card>

        {/* Lending Vault (Receivables) */}
        <Card className="bg-card rounded-[2rem] border-0 shadow-sm p-2">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="font-bold text-muted-foreground">Lending Vault</div>
              <div className="h-8 w-8 rounded-full border flex items-center justify-center">
                <Users className="h-4 w-4 text-gray-400" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-foreground mb-4">
              {formatLKR(summary.totalReceivable)}
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full text-xs font-bold flex items-center">
                <Users className="h-3 w-3 mr-1" /> Active
              </div>
              <span className="text-xs text-muted-foreground">loans given</span>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* FinSet Charts Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Money Flow (Bar Chart) */}
        <Card className="col-span-2 bg-card rounded-[2rem] border-0 shadow-sm p-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className=" text-lg font-bold">Money flow</CardTitle>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-indigo-500"></div> Income
                <div className="w-2 h-2 rounded-full bg-indigo-200"></div> Expense
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.moneyFlow}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="income" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                  <Area type="monotone" dataKey="expense" stroke="#c7d2fe" strokeWidth={3} fillOpacity={0.2} fill="#c7d2fe" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Budget (Donut Chart) */}
        <Card className="bg-card rounded-[2rem] border-0 shadow-sm p-2 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-bold">Budget</CardTitle>
            <div className="h-8 w-8 rounded-full border flex items-center justify-center">
              <ArrowUpRight className="h-4 w-4 text-gray-400" />
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center items-center relative">
            <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
              <span className="text-xs text-muted-foreground">Total Expense</span>
              <span className="text-xl font-bold">{formatLKR(chartData.budgetBreakdown.total)}</span>
            </div>
            {/* Visual Mock of Donut with CSS or SVG for simplicity if Recharts is complex in-line */}
            <div className="h-[200px] w-full mt-4">
              {/* Using a simple CSS conic gradient for the 'Donut' look to save complexity/dep issues for this visual step */}
              <div className="w-48 h-48 rounded-full mx-auto" style={{
                background: 'conic-gradient(#6366f1 70%, #e0e7ff 0)',
                position: 'relative'
              }}>
                <div className="absolute inset-4 bg-card rounded-full"></div>
              </div>
            </div>

            <div className="w-full mt-6 space-y-3">
              {chartData.budgetBreakdown.categories.map((cat, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${idx === 0 ? 'bg-indigo-500' : 'bg-indigo-200'}`}></div>
                    <span className="text-muted-foreground">{cat.name}</span>
                  </div>
                  <span className="font-bold">{Math.round((cat.value / (chartData.budgetBreakdown.total || 1)) * 100)}%</span>
                </div>
              ))}
              {chartData.budgetBreakdown.categories.length === 0 && (
                <div className="text-center text-xs text-muted-foreground">No expenses this month</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transactions List Only (Removed Saving Goals) */}
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">

        {/* Recent Transactions List */}
        {/* Recent Transactions List */}
        <Card className="col-span-3 bg-card rounded-[2rem] border-0 shadow-sm p-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-bold">Recent transactions</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" className="h-8 text-xs font-bold border-indigo-200 text-indigo-700 hover:bg-indigo-50 hover:text-indigo-800 dark:border-indigo-800 dark:text-indigo-400 dark:hover:bg-indigo-900/50" onClick={() => router.push('/app/history')}>See all</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="relative w-full overflow-auto">
              {recentTransactions.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground italic">No recent activity.</div>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-transparent border-b-0">
                    <tr>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Payment Name</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="space-y-2">
                    {recentTransactions.map((t) => (
                      <tr key={t.id} className="hover:bg-indigo-50/50 transition-colors group rounded-xl">
                        <td className="px-4 py-4 font-medium text-foreground group-hover:rounded-l-2xl">
                          {format(new Date(t.date), 'dd MMM HH:mm')}
                        </td>
                        <td className="px-4 py-4 flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500">
                            {t.type === 'INCOME' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                          </div>
                          <span className="font-bold text-foreground">{t.description}</span>
                        </td>
                        <td className="px-4 py-4 text-muted-foreground">
                          {t.type === 'INCOME' ? 'Income' : 'General'}
                        </td>
                        <td className={`px-4 py-4 text-right font-bold group-hover:rounded-r-2xl ${t.type === 'INCOME' ? 'text-emerald-600' : 'text-foreground'}`}>
                          {t.type === 'INCOME' ? '+' : '-'}{formatLKR(Number(t.amount))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

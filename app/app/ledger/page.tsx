import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { db } from '@/lib/db';
import { formatLKR } from '@/lib/utils';
import { format } from 'date-fns';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';

import ReportDownloadWrapper from '@/components/reports/ReportDownloadWrapper';

export default async function LedgerPage() {
  const rawTransactions = await db.transaction.findMany({
    orderBy: {
      date: 'desc',
    },
  });

  const transactions = rawTransactions.map(t => ({
    ...t,
    amount: Number(t.amount)
  }));

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 p-2">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-2">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Daily Ledger</h1>
          <p className="text-muted-foreground mt-1">Track your income and expenses in real-time</p>
        </div>
        <div className="flex items-center gap-2">
          <ReportDownloadWrapper transactions={transactions} />
        </div>
      </div>

      <Card className="bg-card rounded-[2rem] border-0 shadow-sm p-2">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-lg font-bold">All Transactions</CardTitle>
            <CardDescription>
              {transactions.length > 0
                ? `Showing ${transactions.length} entries`
                : 'No transactions found'}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="flex h-40 items-center justify-center border-2 border-dashed border-muted rounded-xl bg-muted/20">
              <p className="text-muted-foreground text-sm font-medium">Transaction list will appear here.</p>
            </div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-transparent border-b-0">
                  <tr>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Description</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="space-y-2">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-colors group rounded-xl">
                      <td className="px-4 py-4 font-medium text-foreground group-hover:rounded-l-2xl">
                        {format(new Date(tx.date), 'dd MMM yyyy')}
                      </td>
                      <td className="px-4 py-4 flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${tx.type === 'INCOME' ? 'bg-indigo-50 text-indigo-500' : 'bg-rose-50 text-rose-500'
                          }`}>
                          {tx.type === 'INCOME' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                        </div>
                        <span className="font-bold text-foreground">{tx.description || tx.category}</span>
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">
                        {tx.category}
                      </td>
                      <td className={`px-4 py-4 text-right font-bold ${tx.type === 'INCOME' ? 'text-emerald-600' : 'text-foreground'
                        }`}>
                        {tx.type === 'INCOME' ? '+' : '-'}{formatLKR(Number(tx.amount))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

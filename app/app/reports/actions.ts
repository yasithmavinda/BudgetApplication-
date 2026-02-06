'use server';

import { db } from '@/lib/db';
import { startOfMonth, endOfMonth } from 'date-fns';

export async function getMonthlyReportData() {
  const now = new Date();
  const start = startOfMonth(now);
  const end = endOfMonth(now);

  const transactions = await db.transaction.findMany({
    where: {
      date: {
        gte: start,
        lte: end,
      },
    },
    orderBy: { date: 'desc' },
  });

  const activeLoans = await db.loan.findMany({
    where: { status: 'ACTIVE' },
    include: {
      debtor: true,
    },
  });

  const totalIncome = transactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  // Category Breakdown for Expenses
  const categories: Record<string, number> = {};
  transactions
    .filter(t => t.type === 'EXPENSE')
    .forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + Number(t.amount);
    });

  const categoryBreakdown = Object.entries(categories).map(([name, value]) => ({
    name,
    value,
  }));

  return {
    month: now.toLocaleString('default', { month: 'long', year: 'numeric' }),
    summary: {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
    },
    categoryBreakdown,
    transactions: transactions.map(t => ({
      date: t.date.toISOString().split('T')[0],
      type: t.type,
      category: t.category,
      description: t.description || '-',
      amount: Number(t.amount),
    })),
    loans: activeLoans.map(l => ({
      debtor: l.debtor.name,
      amount: Number(l.amount),
      dateGiven: l.dateGiven.toISOString().split('T')[0],
    })),
  };
}

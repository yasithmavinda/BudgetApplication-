'use server';

import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';


// Helper to validate funds
export async function getUserProfile() {
  const user = await db.user.findFirst();
  if (!user) return null;
  return {
    name: user.name || 'User',
    email: user.email,
  };
}

export async function updateUserProfile(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;

  const user = await db.user.findFirst();
  if (!user) throw new Error('User not found');

  await db.user.update({
    where: { id: user.id },
    data: { name, email }
  });

  revalidatePath('/app');
  revalidatePath('/app/profile');
}

async function checkFunds(requiredAmount: number) {
  const income = await db.transaction.aggregate({
    _sum: { amount: true },
    where: { type: 'INCOME' }
  });
  const expense = await db.transaction.aggregate({
    _sum: { amount: true },
    where: { type: 'EXPENSE' }
  });

  const totalIncome = Number(income._sum.amount || 0);
  const totalExpense = Number(expense._sum.amount || 0);
  const cashOnHand = totalIncome - totalExpense;

  if (requiredAmount > cashOnHand) {
    throw new Error('Insufficient funds. You cannot lend money you don\'t have.');
  }
}

export async function createTransaction(formData: FormData) {
  const amount = parseFloat(formData.get('amount') as string);
  const description = formData.get('description') as string;
  const category = formData.get('category') as string;
  const type = formData.get('type') as string; // 'INCOME' or 'EXPENSE'
  const dateStr = formData.get('date') as string;

  // Basic validation
  if (!amount || !category || !type) {
    throw new Error('Missing required fields');
  }

  // Use the first user found for now (Single User Mode)
  // In a real app, this would come from auth
  const user = await db.user.findFirst();
  if (!user) {
    // Should verify user exists or create seed user if not
    throw new Error('No user found. Please seed the database.');
  }

  await db.transaction.create({
    data: {
      amount: amount,
      description: description,
      category: category,
      type: type,
      name: formData.get('name') as string,
      link: formData.get('link') as string,
      linkName: formData.get('linkName') as string,
      date: dateStr ? new Date(dateStr) : new Date(),
      userId: user.id,
    },
  });

  revalidatePath('/app');
  revalidatePath('/app/ledger');
}

export async function createDebtor(formData: FormData) {
  const name = formData.get('name') as string;
  const phone = formData.get('phone') as string;
  const amount = formData.get('amount') ? parseFloat(formData.get('amount') as string) : null;
  const dueDateStr = formData.get('dueDate') as string;

  if (!name) throw new Error('Name is required');

  // Check funds before creating anything
  if (amount && amount > 0) {
    await checkFunds(amount);
  }

  const user = await db.user.findFirst();
  if (!user) throw new Error('No user found');

  const debtor = await db.debtor.create({
    data: {
      name,
      phone,
      userId: user.id
    }
  });

  if (amount) {
    await db.loan.create({
      data: {
        debtorId: debtor.id,
        amount: amount,
        status: 'ACTIVE',
        dateGiven: new Date(),
        dueDate: dueDateStr ? new Date(dueDateStr) : null,
      }
    });

    // Record as Expense (Money leaving user's hand)
    await db.transaction.create({
      data: {
        amount: amount,
        type: 'EXPENSE', // Money Out
        category: 'Lending',
        description: `Loan given to ${name}`,
        date: new Date(),
        userId: user.id
      }
    });
  }

  revalidatePath('/app/lending');
  revalidatePath('/app');
}

export async function resetData() {
  await db.transaction.deleteMany({});
  await db.loan.deleteMany({});
  await db.debtor.deleteMany({});

  revalidatePath('/app');
  revalidatePath('/app/ledger');
  revalidatePath('/app/lending');
  revalidatePath('/app/history');
}

export async function createLoan(formData: FormData) {
  const debtorId = formData.get('debtorId') as string;
  const amount = parseFloat(formData.get('amount') as string);
  const interestRate = parseFloat(formData.get('interestRate') as string) || 0;
  const dueDateStr = formData.get('dueDate') as string;

  if (!debtorId || !amount) throw new Error('Missing fields');

  // Check funds first
  await checkFunds(amount);

  await db.loan.create({
    data: {
      debtorId,
      amount,
      interestRate,
      dueDate: dueDateStr ? new Date(dueDateStr) : null,
      status: 'ACTIVE',
      dateGiven: new Date(),
    }
  });

  // Record as Expense
  const user = await db.user.findFirst();
  if (user) {
    await db.transaction.create({
      data: {
        amount: amount,
        type: 'EXPENSE', // Money Out
        category: 'Lending',
        description: `Loan given to debtor`, // We don't have name here easily without fetching, simple is fine or fetch above
        date: new Date(),
        userId: user.id
      }
    });
  }

  revalidatePath('/app/lending');
  revalidatePath('/app');
}

export async function deleteTransaction(id: string) {
  await db.transaction.delete({
    where: { id },
  });

  revalidatePath('/app');
  revalidatePath('/app/ledger');
  revalidatePath('/app/history');
}

export async function settleLoan(id: string) {
  const loan = await db.loan.findUnique({
    where: { id },
    include: { debtor: true }
  });

  if (!loan) return;

  await db.transaction.create({
    data: {
      amount: loan.amount, // The full remaining amount
      type: 'INCOME',
      category: 'Loan Settlement',
      description: `Settled loan from ${loan.debtor ? loan.debtor.name : 'Unknown'}`,
      date: new Date(),
      userId: (await db.user.findFirstOrThrow()).id
    }
  });

  await db.loan.delete({
    where: { id },
  });

  revalidatePath('/app/lending');
  revalidatePath('/app');
  revalidatePath('/app/history');
}

export async function repayLoan(loanId: string, amount: number) {
  const loan = await db.loan.findUnique({
    where: { id: loanId },
    include: { debtor: true }
  });

  if (!loan) throw new Error('Loan not found');

  const newAmount = Number(loan.amount) - amount;

  await db.transaction.create({
    data: {
      amount: amount,
      type: 'INCOME',
      category: 'Loan Repayment',
      description: `Repayment from ${loan.debtor ? loan.debtor.name : 'Unknown'}`,
      date: new Date(),
      userId: (await db.user.findFirstOrThrow()).id
    }
  });

  if (newAmount <= 0) {
    await db.loan.delete({ where: { id: loanId } });
  } else {
    await db.loan.update({
      where: { id: loanId },
      data: { amount: newAmount }
    });
  }

  revalidatePath('/app/lending');
  revalidatePath('/app');
  revalidatePath('/app/history');
}

export async function settleAllLoans(debtorId: string) {
  const debtor = await db.debtor.findUnique({
    where: { id: debtorId },
    include: {
      loans: {
        where: { status: 'ACTIVE' }
      }
    }
  });

  if (!debtor || debtor.loans.length === 0) return;

  const totalAmount = debtor.loans.reduce((sum: number, loan: any) => sum + Number(loan.amount), 0);

  await db.transaction.create({
    data: {
      amount: totalAmount,
      type: 'INCOME',
      category: 'Loan Settlement',
      description: `Full Settlement from ${debtor.name}`,
      date: new Date(),
      userId: (await db.user.findFirstOrThrow()).id
    }
  });

  await db.loan.deleteMany({
    where: {
      debtorId: debtorId,
      status: 'ACTIVE'
    }
  });

  revalidatePath('/app/lending');
  revalidatePath(`/app/lending/${debtorId}`); // Revalidate specific history page
  revalidatePath('/app');
  revalidatePath('/app/history');
}

export async function consolidateLoans(debtorId: string) {
  const debtor = await db.debtor.findUnique({
    where: { id: debtorId },
    include: {
      loans: {
        where: { status: 'ACTIVE' }
      }
    }
  });

  if (!debtor || debtor.loans.length <= 1) return;

  const totalAmount = debtor.loans.reduce((sum: number, loan: any) => sum + Number(loan.amount), 0);

  await db.loan.deleteMany({
    where: {
      debtorId: debtorId,
      status: 'ACTIVE'
    }
  });

  await db.loan.create({
    data: {
      debtorId: debtorId,
      amount: totalAmount,
      status: 'ACTIVE',
      dateGiven: new Date(),
      dueDate: null,
    }
  });

  revalidatePath('/app/lending');
  revalidatePath(`/app/lending/${debtorId}`);
  revalidatePath('/app');
}

export async function deleteDebtor(debtorId: string) {
  const loans = await db.loan.findMany({
    where: { debtorId: debtorId },
    select: { id: true }
  });
  const loanIds = loans.map((l: any) => l.id);

  await db.repayment.deleteMany({
    where: { loanId: { in: loanIds } }
  });

  await db.loan.deleteMany({
    where: { debtorId: debtorId }
  });

  await db.debtor.delete({
    where: { id: debtorId }
  });

  revalidatePath('/app/lending');
  revalidatePath('/app');
}

// ... existing exports ...

export async function getFinancialSummary() {
  const transactions = await db.transaction.findMany();
  const activeLoans = await db.loan.findMany({
    where: { status: 'ACTIVE' }
  });

  const totalIncome = transactions
    .filter((t) => t.type === 'INCOME')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalReceivable = activeLoans
    .reduce((sum, l) => sum + Number(l.amount), 0);

  const cashOnHand = totalIncome - totalExpense;
  const netPosition = cashOnHand + totalReceivable;

  return {
    netPosition,
    disposableIncome: totalIncome,
    totalExpense, // Add this
    cashOnHand,
    totalReceivable,
  };
}

export async function getRecentTransactions() {
  const transactions = await db.transaction.findMany({
    take: 5,
    orderBy: { date: 'desc' }
  });

  return transactions.map((t) => ({
    ...t,
    amount: Number(t.amount),
    date: t.date.toISOString()
  }));
}

export async function getDashboardChartData() {
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  // 1. Fetch transactions for Money Flow (Last 6 Months)
  const transactions = await db.transaction.findMany({
    where: {
      date: {
        gte: sixMonthsAgo,
      }
    },
    orderBy: { date: 'asc' }
  });

  // Group by Month
  const moneyFlowMap = new Map<string, { income: number; expense: number }>();

  // Initialize last 6 months to ensure we have data points even if 0
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = d.toLocaleString('default', { month: 'short' });
    // Prepend to maintain order (we'll sort later or just build in rev order)
    // Actually simpler: just loop forward from 6 months ago
  }

  const months = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth() + i, 1);
    months.push(d.toLocaleString('default', { month: 'short' }));
  }

  // Iterate transactions and sum up
  const flowData = months.map(month => ({ name: month, income: 0, expense: 0 }));

  transactions.forEach(t => {
    const tMonth = t.date.toLocaleString('default', { month: 'short' });
    const entry = flowData.find(d => d.name === tMonth);
    if (entry) {
      if (t.type === 'INCOME') entry.income += Number(t.amount);
      else entry.expense += Number(t.amount);
    }
  });


  // 2. Budget Breakdown (Current Month Expenses by Category)
  const currentMonthTransactions = transactions.filter(t => t.date >= currentMonthStart && t.type === 'EXPENSE');

  const categoryMap: Record<string, number> = {};
  let totalCurrentExpense = 0;

  currentMonthTransactions.forEach(t => {
    const amount = Number(t.amount);
    categoryMap[t.category] = (categoryMap[t.category] || 0) + amount;
    totalCurrentExpense += amount;
  });

  const budgetBreakdown = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value) // Top spenders first
    .slice(0, 5); // Top 5 categories

  return {
    moneyFlow: flowData,
    budgetBreakdown: {
      total: totalCurrentExpense,
      categories: budgetBreakdown
    }
  };
}

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, Plus, ArrowRight, Split, RefreshCw, Check, Wallet } from 'lucide-react';
import { formatLKR } from '@/lib/utils';
import { createTransaction } from '@/app/actions';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Using a simpler icon approach
import {
  ArrowRightLeft
} from 'lucide-react';

interface Transaction {
  id: string;
  from: string;
  to: string;
  amount: number;
  isPaid?: boolean;
}

interface Debt {
  from: string;
  to: string;
  amount: number;
}

export default function SplitBillPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [isSettlementDialogOpen, setIsSettlementDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('wealthguard-split-transactions');
    if (saved) {
      try {
        setTransactions(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved transactions", e);
      }
    } else {
      // Default initial state if nothing saved
      setTransactions([{ id: '1', from: 'Alice', to: 'Bob', amount: 100 }]);
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage whenever transactions change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('wealthguard-split-transactions', JSON.stringify(transactions));
    }
  }, [transactions, isLoaded]);

  const addTransaction = () => {
    setTransactions([
      ...transactions,
      { id: Math.random().toString(36).substr(2, 9), from: '', to: '', amount: 0, isPaid: false },
    ]);
  };

  const removeTransaction = (id: string) => {
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  const updateTransaction = (id: string, field: keyof Transaction, value: string | number | boolean) => {
    setTransactions(
      transactions.map((t) => {
        if (t.id !== id) return t;
        // Explicitly handle boolean toggle for isPaid to avoid any type coercion issues
        if (field === 'isPaid') {
          return { ...t, [field]: Boolean(value) };
        }
        return { ...t, [field]: value };
      })
    );
  };

  const simplifiedDebts = useMemo(() => {
    if (transactions.length === 0) return [];

    const balances: Record<string, number> = {};

    transactions.forEach((t) => {
      // Ignore paid transactions
      if (t.isPaid) return;

      const amount = Number(t.amount);
      if (!t.from || !t.to || isNaN(amount) || amount <= 0) return;

      const from = t.from.trim();
      const to = t.to.trim();

      balances[from] = (balances[from] || 0) - amount;
      balances[to] = (balances[to] || 0) + amount;
    });

    const debtors: { name: string; amount: number }[] = [];
    const creditors: { name: string; amount: number }[] = [];

    Object.entries(balances).forEach(([name, amount]) => {
      if (amount < -0.01) debtors.push({ name: name, amount: amount });
      if (amount > 0.01) creditors.push({ name: name, amount: amount });
    });

    debtors.sort((a, b) => a.amount - b.amount);
    creditors.sort((a, b) => b.amount - a.amount);

    const debts: Debt[] = [];
    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
      const debtor = debtors[i];
      const creditor = creditors[j];

      const amount = Math.min(Math.abs(debtor.amount), creditor.amount);

      debts.push({
        from: debtor.name,
        to: creditor.name,
        amount: Number(amount.toFixed(2)),
      });

      debtor.amount += amount;
      creditor.amount -= amount;

      if (Math.abs(debtor.amount) < 0.01) i++;
      if (creditor.amount < 0.01) j++;
    }

    return debts;
  }, [transactions]);

  // Extract unique names for autocomplete
  const uniqueNames = useMemo(() => {
    const names = new Set<string>();
    transactions.forEach(t => {
      if (t.from) names.add(t.from);
      if (t.to) names.add(t.to);
    });
    return Array.from(names).sort();
  }, [transactions]);

  const initiateSettlement = (debt: Debt) => {
    setSelectedDebt(debt);
    setIsSettlementDialogOpen(true);
  };

  const processSettlement = async (ledgerType?: 'INCOME' | 'EXPENSE') => {
    if (!selectedDebt) return;
    setIsSubmitting(true);

    try {
      if (ledgerType) {
        const formData = new FormData();
        formData.append('amount', selectedDebt.amount.toString());
        formData.append('type', ledgerType);
        formData.append('date', new Date().toISOString());

        if (ledgerType === 'INCOME') {
          // User Received Money
          formData.append('category', 'Debt Repayment');
          formData.append('description', `Received from ${selectedDebt.from} (Debt Settlement)`);
          formData.append('name', selectedDebt.from);
        } else {
          // User Paid Money
          formData.append('category', 'Debt Payment');
          formData.append('description', `Paid to ${selectedDebt.to} (Debt Settlement)`);
          formData.append('name', selectedDebt.to);
        }

        await createTransaction(formData);
      }

      // Local Settlement Logic
      const newTransaction: Transaction = {
        id: Math.random().toString(36).substr(2, 9),
        from: selectedDebt.to,   // The person who WAS owed now "owes" (received) the payment value
        to: selectedDebt.from,   // The person who OWED now "is owed" (paid) the payment value
        amount: selectedDebt.amount,
        isPaid: false
      };

      const newTransactions = [...transactions, newTransaction];
      setTransactions(newTransactions);

      setIsSettlementDialogOpen(false);
      setSelectedDebt(null);

      const actionMsg = ledgerType
        ? (ledgerType === 'INCOME' ? 'Received & Recorded' : 'Paid & Recorded')
        : 'Settled locally';

      alert(`Success: ${actionMsg}`);

    } catch (error) {
      console.error(error);
      alert('Failed to record transaction. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 p-2">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-2">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Debt Simplifier</h1>
          <p className="text-muted-foreground mt-1">Easily settle shared expenses with the fewest transactions.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <Card className="border-0 shadow-sm bg-card rounded-[2rem]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowRightLeft className="h-5 w-5 text-indigo-600" />
              Transactions (IOUs)
            </CardTitle>
            <CardDescription>Who owes whom? Add all your receipts here.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              {transactions.map((t) => (
                <div key={t.id} className="flex flex-col sm:flex-row gap-2 items-center bg-muted/30 p-3 rounded-2xl hover:bg-muted/50 transition-colors">
                  <div className="flex-1 w-full sm:w-auto">
                    <Label className="text-xs text-muted-foreground ml-1 mb-1 block sm:hidden">Receiver (Owes)</Label>
                    <Input
                      placeholder="Name (Receiver)"
                      list="names-list"
                      value={t.from}
                      onChange={(e) => updateTransaction(t.id, 'from', e.target.value)}
                      className="h-10 bg-background border-0 ring-1 ring-border/50 focus:ring-indigo-500 rounded-xl"
                    />
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 rotate-90 sm:rotate-0" />
                  <div className="flex-1 w-full sm:w-auto">
                    <Label className="text-xs text-muted-foreground ml-1 mb-1 block sm:hidden">Payer (Owed)</Label>
                    <Input
                      placeholder="Name (Payer)"
                      list="names-list"
                      value={t.to}
                      onChange={(e) => updateTransaction(t.id, 'to', e.target.value)}
                      className="h-10 bg-background border-0 ring-1 ring-border/50 focus:ring-indigo-500 rounded-xl"
                    />
                  </div>
                  <div className="relative w-full sm:w-32 shrink-0">
                    <Label className="text-xs text-muted-foreground ml-1 mb-1 block sm:hidden">Amount</Label>
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-bold pt-3 sm:pt-0">Rs.</span>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={t.amount || ''}
                      onChange={(e) => updateTransaction(t.id, 'amount', parseFloat(e.target.value))}
                      className="h-10 bg-background border-0 ring-1 ring-border/50 focus:ring-indigo-500 rounded-xl pl-8 font-bold text-right"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl shrink-0 mt-6 sm:mt-0"
                    onClick={() => removeTransaction(t.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>

                  {/* Mark as Paid Toggle */}
                  <Button
                    variant={t.isPaid ? "default" : "outline"}
                    size="sm"
                    className={`h-10 rounded-xl mt-6 sm:mt-0 px-3 ${t.isPaid
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600"
                      : "border-dashed text-muted-foreground hover:text-foreground"
                      }`}
                    onClick={() => updateTransaction(t.id, 'isPaid', !t.isPaid)}
                    title={t.isPaid ? "Mark as Unpaid" : "Mark as Paid"}
                  >
                    <Check className={`h-4 w-4 ${t.isPaid ? "" : "opacity-50"}`} />
                    {t.isPaid && <span className="ml-2">Paid</span>}
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex gap-4 pt-2">
              <Button variant="outline" onClick={addTransaction} className="flex-1 rounded-xl h-12 border-dashed border-2 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700">
                <Plus className="h-4 w-4 mr-2" /> Add Receipt
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Section */}
        <Card className="border-0 shadow-sm bg-card rounded-[2rem] h-fit sticky top-6">
          <CardHeader>
            <CardTitle>The Simplified Plan</CardTitle>
            <CardDescription>Minimal transactions needed to settle up. Updates automatically.</CardDescription>
          </CardHeader>
          <CardContent>
            {transactions.length > 0 ? (
              simplifiedDebts.length > 0 ? (
                <div className="space-y-4">
                  {simplifiedDebts.map((debt, index) => (
                    <div key={index} className="flex flex-col sm:flex-row items-center justify-between p-5 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 border border-emerald-100 dark:border-emerald-900 rounded-2xl gap-4">
                      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
                        <div className="flex flex-col items-center min-w-[60px]">
                          <span className="font-bold text-lg text-foreground">{debt.from}</span>
                          <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Pays</span>
                        </div>
                        <div className="flex flex-col items-center px-4">
                          <ArrowRight className="h-5 w-5 text-emerald-400" />
                        </div>
                        <div className="flex flex-col items-center min-w-[60px]">
                          <span className="font-bold text-lg text-foreground">{debt.to}</span>
                          <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">To</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="font-mono font-bold text-2xl text-emerald-600 dark:text-emerald-400 bg-white/50 dark:bg-black/20 px-4 py-2 rounded-xl text-center shadow-sm">
                          {formatLKR(debt.amount)}
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-10 border-emerald-200 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 dark:border-emerald-800 dark:text-emerald-400"
                          onClick={() => initiateSettlement(debt)}
                        >
                          <Check className="h-4 w-4 mr-1" /> Paid
                        </Button>
                      </div>
                    </div>
                  ))}

                  <div className="mt-8 pt-6 border-t border-dashed text-center">
                    <p className="text-sm text-muted-foreground">
                      Efficiency: Reduced from <span className="font-bold text-foreground">{transactions.length}</span> transactions to <span className="font-bold text-emerald-600">{simplifiedDebts.length}</span>.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground bg-muted/20 rounded-2xl border-2 border-dashed border-muted">
                  <Check className="h-12 w-12 mb-4 text-emerald-500 bg-emerald-100 p-2 rounded-full" />
                  <h3 className="font-bold text-foreground text-lg">All Settled!</h3>
                  <p className="max-w-xs mt-2">Everyone is square. No debts to pay.</p>
                </div>
              )
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
                <RefreshCw className="h-12 w-12 mb-4 opacity-20" />
                <p className="max-w-xs">Enter your receipts on the left to see the calculation.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isSettlementDialogOpen} onOpenChange={setIsSettlementDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              {selectedDebt && `How do you want to record this ${formatLKR(selectedDebt.amount)} payment between ${selectedDebt.from} and ${selectedDebt.to} in your Ledger?`}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-4">

            <Button
              variant="outline"
              className="justify-between h-14 border-2 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
              onClick={() => processSettlement('INCOME')}
              disabled={isSubmitting}
            >
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <ArrowRight className="h-4 w-4 rotate-45" />
                </div>
                <div className="text-left">
                  <div className="font-semibold">I Received Money</div>
                  <div className="text-xs text-muted-foreground">Record as Income</div>
                </div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="justify-between h-14 border-2 hover:border-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              onClick={() => processSettlement('EXPENSE')}
              disabled={isSubmitting}
            >
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                  <ArrowRight className="h-4 w-4 -rotate-45" />
                </div>
                <div className="text-left">
                  <div className="font-semibold">I Paid Money</div>
                  <div className="text-xs text-muted-foreground">Record as Expense</div>
                </div>
              </div>
            </Button>

            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or</span>
              </div>
            </div>

            <Button
              variant="secondary"
              onClick={() => processSettlement()}
              disabled={isSubmitting}
            >
              Just Settle Locally
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <datalist id="names-list">
        {uniqueNames.map(name => (
          <option key={name} value={name} />
        ))}
      </datalist>
    </div>
  );
}

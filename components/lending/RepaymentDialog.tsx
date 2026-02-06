'use client';

import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { repayLoan } from '@/app/actions';
import { formatLKR } from '@/lib/utils';

interface RepaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loanId: string;
  currentAmount: number;
  debtorName: string;
}

export default function RepaymentDialog({ open, onOpenChange, loanId, currentAmount, debtorName }: RepaymentDialogProps) {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(formData: FormData) {
    const amount = parseFloat(formData.get('amount') as string);
    if (!amount) return;

    setLoading(true);
    try {
      await repayLoan(loanId, amount);
      formRef.current?.reset();
      onOpenChange(false);
    } catch (error) {
      console.error(error);
      alert('Failed to record payment');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Record Repayment</DialogTitle>
          <DialogDescription>
            Receiving money from <span className="font-semibold text-foreground">{debtorName}</span>.
            <br />
            Current Balance: <span className="font-mono text-emerald-500">{formatLKR(currentAmount)}</span>
          </DialogDescription>
        </DialogHeader>
        <form action={handleSubmit} ref={formRef} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">
              Amount
            </Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              className="col-span-3"
              required
              max={currentAmount}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading} className="bg-emerald-600 hover:bg-emerald-700">
              {loading ? 'Processing...' : 'Confirm Payment'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

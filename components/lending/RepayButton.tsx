'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DollarSign } from 'lucide-react';
import RepaymentDialog from './RepaymentDialog';

interface RepayButtonProps {
  loanId: string;
  amount: number;
  debtorName: string;
}

export default function RepayButton({ loanId, amount, debtorName }: RepayButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        size="sm"
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-8 border-emerald-500/20 text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-700"
      >
        <DollarSign className="mr-1 h-3 w-3" /> Update
      </Button>
      <RepaymentDialog
        open={open}
        onOpenChange={setOpen}
        loanId={loanId}
        currentAmount={amount}
        debtorName={debtorName}
      />
    </>
  );
}

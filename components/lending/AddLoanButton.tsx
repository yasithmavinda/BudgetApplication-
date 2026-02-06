'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import AddLoanDialog from './AddLoanDialog';

interface AddLoanButtonProps {
  existingDebtors: any[];
}

export default function AddLoanButton({ existingDebtors }: AddLoanButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="mr-2 h-4 w-4" /> New Loan
      </Button>
      <AddLoanDialog open={open} onOpenChange={setOpen} existingDebtors={existingDebtors} />
    </>
  );
}

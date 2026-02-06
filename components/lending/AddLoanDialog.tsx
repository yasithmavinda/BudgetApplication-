'use client';

import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createDebtor, createLoan } from '@/app/actions';

interface AddLoanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingDebtors: any[];
}

export default function AddLoanDialog({ open, onOpenChange, existingDebtors }: AddLoanDialogProps) {
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'NEW' | 'EXISTING'>('EXISTING');
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      if (mode === 'NEW') {
        await createDebtor(formData);
      } else {
        await createLoan(formData);
      }
      formRef.current?.reset();
      onOpenChange(false);
    } catch (error) {
      console.error(error);
      if (error instanceof Error) {
        alert(error.message); // Show the specific error (e.g., Insufficient funds)
      } else {
        alert('Failed to save. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>New Loan</DialogTitle>
          <DialogDescription>Lend money to a contact.</DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 mb-4">
          <Button
            variant={mode === 'EXISTING' ? 'default' : 'outline'}
            onClick={() => setMode('EXISTING')}
            className="w-1/2"
            disabled={existingDebtors.length === 0}
          >
            Existing Contact
          </Button>
          <Button
            variant={mode === 'NEW' ? 'default' : 'outline'}
            onClick={() => setMode('NEW')}
            className="w-1/2"
          >
            New Contact
          </Button>
        </div>

        <form action={handleSubmit} ref={formRef} className="grid gap-4 py-4">

          {mode === 'EXISTING' ? (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="debtorId" className="text-right">
                Select
              </Label>
              <div className="col-span-3">
                <select
                  name="debtorId"
                  required
                  defaultValue=""
                  className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
                >
                  <option value="" disabled>Select one...</option>
                  {existingDebtors.map((d: any) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">Name</Label>
                <Input id="name" name="name" className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="phone" className="text-right">Phone</Label>
                <Input id="phone" name="phone" className="col-span-3" />
              </div>
            </>
          )}

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">Amount (LKR)</Label>
            <Input id="amount" name="amount" type="number" className="col-span-3" required />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="dueDate" className="text-right">Due Date</Label>
            <Input id="dueDate" name="dueDate" type="date" className="col-span-3" />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Loan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

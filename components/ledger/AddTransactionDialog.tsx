'use client';

import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { createTransaction } from '@/app/actions';

interface AddTransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultType?: 'INCOME' | 'EXPENSE';
}

export default function AddTransactionDialog({ open, onOpenChange, defaultType = 'EXPENSE' }: AddTransactionDialogProps) {
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>(defaultType);
  const formRef = useRef<HTMLFormElement>(null);

  // Reset type when dialog opens
  useEffect(() => {
    if (open) {
      setType(defaultType);
    }
  }, [open, defaultType]);

  async function handleSubmit(formData: FormData) {
    setLoading(true);


    try {
      await createTransaction(formData);
      formRef.current?.reset();
      onOpenChange(false);
    } catch (error) {
      console.error(error);
      alert('Failed to save transaction');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add {defaultType === 'INCOME' ? 'Income' : 'Expense'}</DialogTitle>
          <DialogDescription>
            Record a new transaction in your ledger.
          </DialogDescription>
        </DialogHeader>
        <form action={handleSubmit} ref={formRef} className="grid gap-4 py-4">
          {/* Type Selector */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Type</Label>
            <div className="col-span-3 flex gap-2">
              <Button
                type="button"
                variant={type === 'INCOME' ? 'default' : 'outline'}
                className={type === 'INCOME' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                onClick={() => setType('INCOME')}
              >
                Income
              </Button>
              <Button
                type="button"
                variant={type === 'EXPENSE' ? 'default' : 'outline'}
                className={type === 'EXPENSE' ? 'bg-red-600 hover:bg-red-700' : ''}
                onClick={() => setType('EXPENSE')}
              >
                Expense
              </Button>
            </div>
          </div>
          <input type="hidden" name="type" value={type} />

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">
              Amount
            </Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right">
              Category
            </Label>
            <div className="col-span-3">
              <Select name="category" id="category" required>
                {type === 'INCOME' ? (
                  <>
                    <option value="Salary">Salary</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Investment">Investment</option>
                    <option value="Gift">Gift</option>
                    <option value="Other">Other</option>
                  </>
                ) : (
                  <>
                    <option value="Food">Food</option>
                    <option value="Transport">Transport</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Bills">Bills</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Health">Health</option>
                    <option value="Other">Other</option>
                  </>
                )}
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Input
              id="description"
              name="description"
              placeholder="e.g. Lunch at Cafe"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="date" className="text-right">
              Date
            </Label>
            <Input
              id="date"
              name="date"
              type="date"
              defaultValue={new Date().toISOString().split('T')[0]}
              className="col-span-3"
              required
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Transaction'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

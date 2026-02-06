'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Merge } from 'lucide-react';
import { consolidateLoans } from '@/app/actions';

export default function ConsolidateButton({ debtorId, loanCount, disabled }: { debtorId: string, loanCount: number, disabled?: boolean }) {
  const [loading, setLoading] = useState(false);

  async function handleConsolidate() {
    if (!confirm(`Merge these ${loanCount} loans into a single loan?`)) return;

    setLoading(true);
    try {
      await consolidateLoans(debtorId);
    } catch (error) {
      console.error(error);
      alert('Failed to consolidate loans');
    } finally {
      setLoading(false);
    }
  }

  if (loanCount <= 1) return null;

  return (
    <Button
      onClick={handleConsolidate}
      disabled={disabled || loading}
      size="sm"
      variant="outline"
      className="text-amber-600 border-amber-600/30 hover:bg-amber-600/10"
    >
      <Merge className="mr-2 h-4 w-4" />
      {loading ? 'Merging...' : 'Merge All'}
    </Button>
  );
}

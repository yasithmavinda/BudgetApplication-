'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle2 } from 'lucide-react';
import { settleAllLoans } from '@/app/actions';

export default function SettleAllButton({ debtorId, disabled }: { debtorId: string, disabled?: boolean }) {
  const [loading, setLoading] = useState(false);

  async function handleSettleAll() {
    if (!confirm('This will mark ALL loans for this person as fully paid. Are you sure?')) return;

    setLoading(true);
    try {
      await settleAllLoans(debtorId);
    } catch (error) {
      console.error(error);
      alert('Failed to settle all loans');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      onClick={handleSettleAll}
      disabled={disabled || loading}
      size="sm"
      className="bg-emerald-600 hover:bg-emerald-700 text-white"
    >
      <CheckCircle2 className="mr-2 h-4 w-4" />
      {loading ? 'Settling...' : 'Settle All Debt'}
    </Button>
  );
}

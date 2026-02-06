'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle2 } from 'lucide-react';
import { settleLoan } from '@/app/actions';

export default function SettleLoanButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false);

  async function handleSettle() {
    if (!confirm('Mark this loan as settled (deleted)?')) return;

    setLoading(true);
    try {
      await settleLoan(id);
    } catch (error) {
      console.error(error);
      alert('Failed to settle loan');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      size="sm"
      onClick={handleSettle}
      disabled={loading}
      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
    >
      {loading ? 'Processing...' : 'Settle / Delete'}
    </Button>
  );
}

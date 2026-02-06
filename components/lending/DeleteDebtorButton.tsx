'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { deleteDebtor } from '@/app/actions';
import { useRouter } from 'next/navigation';

export default function DeleteDebtorButton({ debtorId }: { debtorId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    if (!confirm('ARE YOU SURE? This will permanently delete this person and ALL their loan history. This cannot be undone.')) return;

    setLoading(true);
    try {
      await deleteDebtor(debtorId);
      router.push('/app/lending'); // Redirect back to lending list
    } catch (error) {
      console.error(error);
      alert('Failed to delete debtor');
      setLoading(false);
    }
  }

  return (
    <Button
      onClick={handleDelete}
      disabled={loading}
      variant="destructive"
      size="sm" // Small button
    >
      <Trash2 className="h-4 w-4 mr-2" />
      {loading ? 'Deleting...' : 'Delete Person'}
    </Button>
  );
}

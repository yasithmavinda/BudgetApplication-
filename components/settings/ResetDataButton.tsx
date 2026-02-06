'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { resetData } from '@/app/actions';

export default function ResetDataButton() {
  const [loading, setLoading] = useState(false);

  async function handleReset() {
    if (!confirm('Are you sure you want to delete ALL data? This cannot be undone.')) return;

    setLoading(true);
    try {
      await resetData();
    } catch (error) {
      console.error('Failed to reset data', error);
      alert('Failed to reset data');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleReset}
      disabled={loading}
      className="bg-red-900/50 hover:bg-red-900/80 text-red-100 border border-red-800/50"
    >
      <Trash2 className="mr-2 h-4 w-4" />
      {loading ? 'Resetting...' : 'Reset Data'}
    </Button>
  );
}

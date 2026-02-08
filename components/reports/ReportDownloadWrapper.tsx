'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const DownloadReportButton = dynamic(() => import('./DownloadReportButton'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center gap-2 px-4 py-2 rounded-md bg-muted text-muted-foreground text-sm opacity-50 cursor-not-allowed">
      <Loader2 className="h-4 w-4 animate-spin" />
      <span>Loading...</span>
    </div>
  )
});

interface Transaction {
  id: string;
  amount: number | string;
  type: string;
  category: string;
  description: string | null;
  date: Date;
}

interface ReportDownloadWrapperProps {
  transactions: Transaction[];
}

export default function ReportDownloadWrapper({ transactions }: ReportDownloadWrapperProps) {
  return <DownloadReportButton transactions={transactions} />;
}

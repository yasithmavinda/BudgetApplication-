'use client';

import React, { useEffect, useState } from 'react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { ReportPDF } from './ReportPDF';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import { format, startOfToday } from 'date-fns';

interface Transaction {
  id: string;
  amount: number | string;
  type: string;
  category: string;
  description: string | null;
  date: Date;
}

interface DownloadReportButtonProps {
  transactions: Transaction[];
}

export default function DownloadReportButton({ transactions }: DownloadReportButtonProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <Button variant="outline" disabled className="gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading PDF...
      </Button>
    );
  }

  // Filter for Today only
  const filteredTransactions = transactions.filter(t =>
    new Date(t.date) >= startOfToday()
  );

  const fileName = `WealthGuard_Report_${format(new Date(), 'yyyy-MM-dd')}.pdf`;

  return (
    <PDFDownloadLink
      document={
        <ReportPDF
          transactions={filteredTransactions}
          title="Daily Financial Report"
          subTitle={format(new Date(), 'PPPP')}
        />
      }
      fileName={fileName}
    >
      {({ blob, url, loading, error }) =>
        loading ? (
          <Button variant="outline" disabled className="gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Generating...
          </Button>
        ) : (
          <Button variant="outline" className="gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:border-emerald-800 dark:text-emerald-400">
            <Download className="h-4 w-4" />
            Download Report
          </Button>
        )
      }
    </PDFDownloadLink>
  );
}

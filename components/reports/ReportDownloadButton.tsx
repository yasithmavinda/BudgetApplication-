'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { FileText, Loader2 } from 'lucide-react';

// Dynamic import for PDFDownloadLink to avoid SSR issues
const PDFDownloadLink = dynamic(
  () => import('@react-pdf/renderer').then((mod) => mod.PDFDownloadLink),
  {
    ssr: false,
    loading: () => <Button variant="outline" disabled><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading PDF...</Button>,
  }
);

import MonthlyReportPDF from './MonthlyReportPDF';

interface ReportDownloadButtonProps {
  summary: {
    netPosition: number;
    disposableIncome: number;
    cashOnHand: number;
    totalReceivable: number;
  };
  transactions: any[];
}

export default function ReportDownloadButton({ summary, transactions }: ReportDownloadButtonProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <Button variant="outline" disabled className="border-indigo-200 text-indigo-700 bg-indigo-50/50">
        <FileText className="mr-2 h-4 w-4" /> Download Report
      </Button>
    );
  }

  return (
    <PDFDownloadLink
      document={<MonthlyReportPDF summary={summary} transactions={transactions} />}
      fileName={`monthly_report_${new Date().toISOString().slice(0, 10)}.pdf`}
    >
      {/* @ts-ignore - render props type mismatch often happens with this lib but works */}
      {({ blob, url, loading, error }: any) => (
        <Button
          variant="outline"
          disabled={loading}
          className="border-indigo-200 text-indigo-700 hover:bg-indigo-50 hover:text-indigo-800 dark:border-indigo-800 dark:text-indigo-400 dark:hover:bg-indigo-900/20"
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <FileText className="mr-2 h-4 w-4" />
          )}
          {loading ? 'Generating...' : 'Download Report'}
        </Button>
      )}
    </PDFDownloadLink>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import AnalyticsReportPDF from '@/components/reports/AnalyticsReportPDF';

// Dynamic import for PDFDownloadLink
const PDFDownloadLink = dynamic(
  () => import('@react-pdf/renderer').then((mod) => mod.PDFDownloadLink),
  {
    ssr: false,
    loading: () => <Button className="bg-indigo-600" disabled><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Preparing...</Button>,
  }
);

interface ReportDownloaderProps {
  data: any; // Using any for simplicity as it matches the inferred type from actions
}

export default function ReportDownloader({ data }: ReportDownloaderProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
        <Download className="mr-2 h-4 w-4" /> Download Monthly Report
      </Button>
    );
  }

  return (
    <PDFDownloadLink
      document={<AnalyticsReportPDF data={data} />}
      fileName={`WealthGuard_Report_${data.month?.replace(' ', '_') || 'Monthly'}.pdf`}
    >
      {/* @ts-ignore */}
      {({ blob, url, loading, error }: any) => (
        <Button
          className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          {loading ? 'Preparing PDF...' : 'Download Monthly Report'}
        </Button>
      )}
    </PDFDownloadLink>
  );
}

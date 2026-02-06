import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { PieChart } from 'lucide-react';
import ReportDownloader from './ReportDownloader';

import { getMonthlyReportData } from './actions';
import MonthlyAnalytics from './MonthlyAnalytics';

export default async function ReportsPage() {
  const data = await getMonthlyReportData();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 p-2">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-2">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Financial Reports</h1>
          <p className="text-muted-foreground mt-1">Deep dive into your wealth analytics</p>
        </div>
        <ReportDownloader data={data} />
      </div>

      <div className="bg-card rounded-[2rem] border-0 shadow-sm p-4">
        <MonthlyAnalytics data={data} />
      </div>
    </div>
  );
}

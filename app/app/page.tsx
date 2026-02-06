import { getFinancialSummary, getRecentTransactions, getDashboardChartData, getUserProfile } from '@/app/actions';
import FinancialDashboard from '@/components/dashboard/FinancialDashboard';

export default async function DashboardPage() {
  const summary = await getFinancialSummary();
  const recentTransactions = await getRecentTransactions();
  const chartData = await getDashboardChartData();
  const userProfile = await getUserProfile();

  return (
    <FinancialDashboard
      initialSummary={summary}
      recentTransactions={recentTransactions}
      chartData={chartData}
      userProfile={userProfile}
    />
  );
}

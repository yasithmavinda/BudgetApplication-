import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Phone, Calendar, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { formatLKR } from '@/lib/utils';
import { format } from 'date-fns';
import SettleAllButton from '@/components/lending/SettleAllButton';
import RepayButton from '@/components/lending/RepayButton';
import SettleLoanButton from '@/components/lending/SettleLoanButton';
import ConsolidateButton from '@/components/lending/ConsolidateButton';
import DeleteDebtorButton from '@/components/lending/DeleteDebtorButton';

export default async function DebtorHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const debtor = await db.debtor.findUnique({
    where: { id },
    include: {
      loans: {
        where: { status: 'ACTIVE' },
        orderBy: { dateGiven: 'desc' }
      }
    }
  });

  if (!debtor) {
    return <div>Debtor not found</div>;
  }

  // Find transactions related to this debtor by name
  const transactions = await db.transaction.findMany({
    where: {
      description: {
        contains: debtor.name
      }
    },
    orderBy: {
      date: 'desc'
    }
  });

  const totalActiveDebt = debtor.loans.reduce((sum, loan) => sum + Number(loan.amount), 0);
  const totalRepaidAlready = transactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/app/lending">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{debtor.name}</h1>
            <div className="flex items-center text-muted-foreground">
              <Phone className="h-4 w-4 mr-2" /> {debtor.phone || 'No Phone'}
            </div>
          </div>
        </div>
        <DeleteDebtorButton debtorId={debtor.id} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-amber-500/10 border-amber-500/20">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-amber-600 font-medium text-sm">CURRENTLY OWES</CardTitle>
            <div className="flex gap-2">
              <ConsolidateButton debtorId={debtor.id} loanCount={debtor.loans.length} />
              {totalActiveDebt > 0 && <SettleAllButton debtorId={debtor.id} />}
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600">{formatLKR(totalActiveDebt)}</div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/10 border-emerald-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-emerald-600 font-medium text-sm">TOTAL REPAID</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600">{formatLKR(totalRepaidAlready)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Active Loans Column */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5" /> Active Loans
          </h2>
          {debtor.loans.length === 0 ? (
            <p className="text-muted-foreground text-sm italic">No active loans.</p>
          ) : (
            debtor.loans.map(loan => (
              <Card key={loan.id}>
                <CardContent className="p-4 flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-2xl font-bold">{formatLKR(Number(loan.amount))}</div>
                      <div className="text-xs text-muted-foreground">
                        Given: {format(new Date(loan.dateGiven), 'MMM dd, yyyy')}
                      </div>
                    </div>
                    <div className="text-right">
                      {loan.dueDate && (
                        <div className="text-sm text-red-400">
                          Due: {format(new Date(loan.dueDate), 'MMM dd, yyyy')}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
                    <RepayButton loanId={loan.id} amount={Number(loan.amount)} debtorName={debtor.name} />
                    <SettleLoanButton id={loan.id} />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Transaction History Column */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <ArrowDownLeft className="h-5 w-5" /> History
          </h2>
          {transactions.length === 0 ? (
            <p className="text-muted-foreground text-sm italic">No history found.</p>
          ) : (
            <div className="space-y-2">
              {transactions.map(tx => (
                <div key={tx.id} className="flex items-center justify-between p-3 border rounded-lg bg-card/50">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${tx.type === 'INCOME' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                      {tx.type === 'INCOME' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                    </div>
                    <div>
                      <div className="font-medium">{tx.description}</div>
                      <div className="text-xs text-muted-foreground">{format(new Date(tx.date), 'MMM dd, yyyy')}</div>
                    </div>
                  </div>
                  <div className={`font-mono font-bold ${tx.type === 'INCOME' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {tx.type === 'INCOME' ? '+' : '-'}{formatLKR(Number(tx.amount))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

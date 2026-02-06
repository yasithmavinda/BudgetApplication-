import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Users, Phone, Calendar } from 'lucide-react';
import AddLoanButton from '@/components/lending/AddLoanButton';
import { db } from '@/lib/db';
import { formatLKR } from '@/lib/utils'; // Assuming this utility exists

import RepayButton from '@/components/lending/RepayButton';
import SettleLoanButton from '@/components/lending/SettleLoanButton';

export default async function LendingPage() {
  const debtors = await db.debtor.findMany({
    include: {
      loans: {
        where: { status: 'ACTIVE' },
        orderBy: { dateGiven: 'desc' }
      }
    }
  });

  // For AddLoanButton: Pass simplified debtor list
  const simpleDebtors = debtors.map((d) => ({ id: d.id, name: d.name }));

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 p-2">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-2">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">The Lending Vault</h1>
          <p className="text-muted-foreground mt-1">Manage debtors and track active loans</p>
        </div>
        <AddLoanButton existingDebtors={simpleDebtors} />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {debtors.length === 0 ? (
          <Card className="col-span-full border-dashed bg-transparent shadow-none border-2 border-muted">
            <CardContent className="flex flex-col items-center justify-center p-8 text-center">
              <div className="p-4 bg-muted rounded-full mb-4">
                <Users className="h-8 w-8 text-muted-foreground opacity-50" />
              </div>
              <h3 className="text-lg font-bold text-foreground">No Active Loans</h3>
              <p className="text-sm text-muted-foreground max-w-sm mt-2">
                You haven't added any debtors yet. Start by recording a new loan to track your receivables.
              </p>
            </CardContent>
          </Card>
        ) : (
          debtors.map((debtor) => {
            const totalDebt = debtor.loans.reduce((sum, loan) => sum + Number(loan.amount), 0);

            return (
              <Card key={debtor.id} className="bg-card rounded-[2rem] border-0 shadow-sm p-2 hover:shadow-md transition-all group">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl font-bold">{debtor.name}</CardTitle>
                      {debtor.phone && (
                        <CardDescription className="flex items-center mt-1 text-xs">
                          <Phone className="h-3 w-3 mr-1" /> {debtor.phone}
                        </CardDescription>
                      )}
                    </div>
                    <div className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-500 px-3 py-1 rounded-full text-xs font-bold">
                      {debtor.loans.length} Active
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-6 p-4 bg-amber-50/50 dark:bg-amber-900/10 rounded-2xl">
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Total Owed</p>
                    <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-500">{formatLKR(totalDebt)}</p>
                  </div>

                  {debtor.loans.length > 0 && (
                    <div className="space-y-3 mb-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground pl-1">Recent Loans</p>
                      {debtor.loans.slice(0, 3).map((loan) => (
                        <div key={loan.id} className="flex justify-between items-center text-sm p-3 bg-muted/40 rounded-xl">
                          <span className="font-bold font-mono text-foreground">{formatLKR(Number(loan.amount))}</span>
                          <div className="flex gap-2 items-center">
                            <span className="text-muted-foreground text-[10px] hidden sm:block">
                              {loan.dueDate ? new Date(loan.dueDate).toLocaleDateString() : 'No Date'}
                            </span>
                            <div className='flex gap-1'>
                              <RepayButton loanId={loan.id} amount={Number(loan.amount)} debtorName={debtor.name} />
                              <SettleLoanButton id={loan.id} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-2">
                    <Link href={`/app/lending/${debtor.id}`}>
                      <Button variant="ghost" size="sm" className="w-full text-xs font-bold bg-muted/50 hover:bg-muted rounded-xl h-9">View Full History</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

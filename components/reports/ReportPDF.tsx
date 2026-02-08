import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font } from '@react-pdf/renderer';
import { format } from 'date-fns';

// Register a nice font (optional, using standard fonts for now is safer)
// Font.register({ family: 'Inter', src: '...' });

const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 30,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#111827',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  section: {
    margin: 10,
    padding: 10,
    flexGrow: 1,
  },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F3F4F6',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  summaryItem: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 10,
    color: '#6B7280',
    textTransform: 'uppercase',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 4,
  },
  table: {
    display: 'flex',
    width: 'auto',
    borderStyle: 'solid',
    borderWidth: 1,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderColor: '#E5E7EB',
  },
  tableRow: {
    margin: 'auto',
    flexDirection: 'row',
  },
  tableCol: {
    width: '25%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: '#E5E7EB',
  },
  tableHeader: {
    backgroundColor: '#F9FAFB',
  },
  tableCell: {
    margin: 5,
    fontSize: 10,
  },
  income: {
    color: '#059669',
  },
  expense: {
    color: '#DC2626',
  }
});

interface Transaction {
  id: string;
  amount: number | string; // Handle potentially serialised Decimal
  type: string;
  category: string;
  description: string | null;
  date: Date;
}

interface ReportPDFProps {
  transactions: Transaction[];
  date?: Date;
  title?: string;
  subTitle?: string;
}

const formatCurrency = (amount: number) => {
  return `Rs. ${amount.toFixed(2)}`;
};

export const ReportPDF = ({ transactions, date = new Date(), title, subTitle }: ReportPDFProps) => {
  const totalIncome = transactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const netBalance = totalIncome - totalExpense;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>{title || 'Financial Report'}</Text>
          <Text style={styles.subtitle}>{subTitle || format(date, 'PPPP')}</Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Income</Text>
            <Text style={[styles.summaryValue, { color: '#059669' }]}>{formatCurrency(totalIncome)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Expense</Text>
            <Text style={[styles.summaryValue, { color: '#DC2626' }]}>{formatCurrency(totalExpense)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Net Balance</Text>
            <Text style={styles.summaryValue}>{formatCurrency(netBalance)}</Text>
          </View>
        </View>

        <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 10 }}>Transaction Details</Text>

        <View style={styles.table}>
          <View style={[styles.tableRow, styles.tableHeader]}>
            <View style={[styles.tableCol, { width: '20%' }]}>
              <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Date</Text>
            </View>
            <View style={[styles.tableCol, { width: '40%' }]}>
              <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Description</Text>
            </View>
            <View style={[styles.tableCol, { width: '20%' }]}>
              <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>Category</Text>
            </View>
            <View style={[styles.tableCol, { width: '20%' }]}>
              <Text style={[styles.tableCell, { fontWeight: 'bold', textAlign: 'right' }]}>Amount</Text>
            </View>
          </View>

          {transactions.map((t) => (
            <View style={styles.tableRow} key={t.id}>
              <View style={[styles.tableCol, { width: '20%' }]}>
                <Text style={styles.tableCell}>{format(new Date(t.date), 'dd MMM')}</Text>
              </View>
              <View style={[styles.tableCol, { width: '40%' }]}>
                <Text style={styles.tableCell}>{t.description || '-'}</Text>
              </View>
              <View style={[styles.tableCol, { width: '20%' }]}>
                <Text style={styles.tableCell}>{t.category}</Text>
              </View>
              <View style={[styles.tableCol, { width: '20%' }]}>
                <Text style={[
                  styles.tableCell,
                  { textAlign: 'right' },
                  t.type === 'INCOME' ? styles.income : styles.expense
                ]}>
                  {t.type === 'INCOME' ? '+' : '-'}{Number(t.amount).toFixed(2)}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={{ position: 'absolute', bottom: 30, left: 0, right: 0, textAlign: 'center', fontSize: 10, color: '#9CA3AF' }}>
          Generated by WealthGuard
        </Text>
      </Page>
    </Document>
  );
};

import React from 'react';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';
import { format } from 'date-fns';

const styles = StyleSheet.create({
  page: { flexDirection: 'column', backgroundColor: '#FFFFFF', padding: 30, fontFamily: 'Helvetica' },
  // Header
  headerContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30, paddingBottom: 20, borderBottomWidth: 2, borderBottomColor: '#4f46e5' },
  brandSection: { flexDirection: 'column' },
  brandTitle: { fontSize: 26, fontWeight: 'heavy', color: '#1e1b4b', textTransform: 'uppercase', letterSpacing: 2 }, // FinSet Brand Color
  brandSubtitle: { fontSize: 10, color: '#64748b', marginTop: 4, letterSpacing: 0.5 },
  reportDate: { fontSize: 10, color: '#94a3b8', textAlign: 'right' },

  // Section Headers
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#1e293b', marginTop: 25, marginBottom: 10, textTransform: 'uppercase' },

  // Summary Cards
  summaryContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  summaryCard: { width: '30%', padding: 15, borderRadius: 8, backgroundColor: '#f8fafc', borderLeftWidth: 4 },
  cardLabel: { fontSize: 9, color: '#64748b', marginBottom: 4, textTransform: 'uppercase' },
  cardValue: { fontSize: 16, fontWeight: 'bold' },

  // Tables
  table: { width: '100%', marginTop: 10 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f1f5f9', paddingVertical: 8, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: '#cbd5e1' },
  tableRow: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  colDate: { width: '20%' },
  colDesc: { width: '55%' },
  colAmount: { width: '25%', textAlign: 'right' },

  headerText: { fontSize: 9, fontWeight: 'bold', color: '#475569', textTransform: 'uppercase' },
  cellText: { fontSize: 10, color: '#334155' },
  cellTextDate: { fontSize: 10, color: '#64748b' },
  cellAmount: { fontSize: 10, fontWeight: 'bold', color: '#0f172a' },

  // Footer
  footer: { position: 'absolute', bottom: 30, left: 30, right: 30, borderTopWidth: 1, borderTopColor: '#e2e8f0', paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between' },
  footerText: { fontSize: 8, color: '#94a3b8' },
  pageNumber: { fontSize: 8, color: '#94a3b8' },
});

interface AnalyticsReportPDFProps {
  data: {
    month: string;
    summary: {
      totalIncome: number;
      totalExpense: number;
      balance: number;
    };
    transactions: any[];
    loans: any[];
  };
}

const formatLKR = (value: number) => {
  return new Intl.NumberFormat('en-LK', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
};

const AnalyticsReportPDF = ({ data }: AnalyticsReportPDFProps) => {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.brandSection}>
            <Text style={styles.brandTitle}>FINSET</Text>
            <Text style={styles.brandSubtitle}>Financial Analytics Report</Text>
          </View>
          <View>
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#4f46e5', textAlign: 'right' }}>{data.month}</Text>
            <Text style={styles.reportDate}>Generated on {format(new Date(), 'MMM dd, yyyy')}</Text>
          </View>
        </View>

        {/* Executive Summary */}
        <Text style={styles.sectionTitle}>Executive Summary</Text>
        <View style={styles.summaryContainer}>
          <View style={[styles.summaryCard, { borderLeftColor: '#10b981' }]}>
            <Text style={styles.cardLabel}>Total Income</Text>
            <Text style={[styles.cardValue, { color: '#059669' }]}>LKR {formatLKR(data.summary.totalIncome)}</Text>
          </View>
          <View style={[styles.summaryCard, { borderLeftColor: '#ef4444' }]}>
            <Text style={styles.cardLabel}>Total Expense</Text>
            <Text style={[styles.cardValue, { color: '#dc2626' }]}>LKR {formatLKR(data.summary.totalExpense)}</Text>
          </View>
          <View style={[styles.summaryCard, { borderLeftColor: '#4f46e5' }]}>
            <Text style={styles.cardLabel}>Net Balance</Text>
            <Text style={[styles.cardValue, { color: '#4f46e5' }]}>LKR {formatLKR(data.summary.balance)}</Text>
          </View>
        </View>

        {/* Transactions Table */}
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <View style={styles.colDate}><Text style={styles.headerText}>DATE</Text></View>
            <View style={styles.colDesc}><Text style={styles.headerText}>DESCRIPTION</Text></View>
            <View style={styles.colAmount}><Text style={styles.headerText}>AMOUNT (LKR)</Text></View>
          </View>
          {data.transactions.slice(0, 15).map((t, i) => (
            <View style={[styles.tableRow, i % 2 === 1 ? { backgroundColor: '#f8fafc' } : {}]} key={i}>
              {/* Force date string conversion to avoid object render errors */}
              <View style={styles.colDate}><Text style={styles.cellTextDate}>{String(t.date).substring(0, 10)}</Text></View>
              <View style={styles.colDesc}><Text style={styles.cellText}>{t.description}</Text></View>
              <View style={styles.colAmount}>
                <Text style={[styles.cellAmount, { color: t.type === 'INCOME' ? '#059669' : '#dc2626' }]}>
                  {t.type === 'INCOME' ? '+' : '-'} {formatLKR(Number(t.amount))}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Active Loans Table - Only if data exists */}
        {data.loans && data.loans.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Active Loans (Receivables)</Text>
            <View style={styles.table}>
              <View style={[styles.tableHeader, { backgroundColor: '#e0e7ff', borderBottomColor: '#c7d2fe' }]}>
                <View style={styles.colDesc}><Text style={[styles.headerText, { color: '#3730a3' }]}>DEBTOR NAME</Text></View>
                <View style={styles.colDate}><Text style={[styles.headerText, { color: '#3730a3' }]}>DATE GIVEN</Text></View>
                <View style={styles.colAmount}><Text style={[styles.headerText, { color: '#3730a3' }]}>AMOUNT (LKR)</Text></View>
              </View>
              {data.loans.map((l, i) => (
                <View style={styles.tableRow} key={i}>
                  <View style={styles.colDesc}><Text style={styles.cellText}>{l.debtor}</Text></View>
                  <View style={styles.colDate}><Text style={styles.cellTextDate}>{String(l.dateGiven).substring(0, 10)}</Text></View>
                  <View style={styles.colAmount}><Text style={styles.cellAmount}>{formatLKR(Number(l.amount))}</Text></View>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>FinSet Economic Platform • Confidential Report</Text>
          <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
};

export default AnalyticsReportPDF;

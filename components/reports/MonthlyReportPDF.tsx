import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font } from '@react-pdf/renderer';
import { format } from 'date-fns';

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 40,
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#10b981', // Emerald 500
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a', // Slate 900
  },
  subtitle: {
    fontSize: 12,
    color: '#64748b', // Slate 500
    marginTop: 4,
  },
  section: {
    margin: 10,
    padding: 10,
    flexGrow: 0,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#0f172a',
    backgroundColor: '#f1f5f9', // Slate 100
    padding: 4,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  summaryItem: {
    width: '45%',
    marginBottom: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0', // Slate 200
  },
  summaryLabel: {
    fontSize: 10,
    color: '#64748b',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#334155', // Slate 700
  },
  table: {
    display: "flex",
    width: "auto",
    borderStyle: "solid",
    borderWidth: 1,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderColor: '#e2e8f0',
    marginTop: 10,
  },
  tableRow: {
    margin: "auto",
    flexDirection: "row"
  },
  tableColHeader: {
    width: "25%",
    borderStyle: "solid",
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    padding: 5,
  },
  tableCol: {
    width: "25%",
    borderStyle: "solid",
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: '#e2e8f0',
    padding: 5,
  },
  tableColDesc: {
    width: "50%",
    borderStyle: "solid",
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: '#e2e8f0',
    padding: 5,
  },
  tableCellHeader: {
    margin: "auto",
    marginTop: 5,
    fontSize: 10,
    fontWeight: 'bold',
    color: '#475569',
  },
  tableCell: {
    margin: "auto",
    marginTop: 5,
    fontSize: 9,
  },
  tableCellRight: {
    margin: "auto",
    marginTop: 5,
    fontSize: 9,
    textAlign: 'right',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    fontSize: 8,
    textAlign: 'center',
    color: '#94a3b8',
  },
  textGreen: {
    color: '#059669', // Emerald 600
  },
  textRed: {
    color: '#dc2626', // Red 600
  }
});

interface MonthlyReportPDFProps {
  summary: {
    netPosition: number;
    disposableIncome: number;
    cashOnHand: number;
    totalReceivable: number;
  };
  transactions: any[];
}

const formatLKR = (value: number) => {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
  }).format(value);
};

const MonthlyReportPDF = ({ summary, transactions }: MonthlyReportPDFProps) => {
  const currentDate = new Date();
  const monthName = format(currentDate, 'MMMM yyyy');

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Economic Platform Report</Text>
          <Text style={styles.subtitle}>Financial Statement for {monthName}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Financial Summary</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Net Position</Text>
              <Text style={styles.summaryValue}>{formatLKR(summary.netPosition)}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Disposable Income</Text>
              <Text style={styles.summaryValue}>{formatLKR(summary.disposableIncome)}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Cash on Hand</Text>
              <Text style={styles.summaryValue}>{formatLKR(summary.cashOnHand)}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Total Receivable</Text>
              <Text style={styles.summaryValue}>{formatLKR(summary.totalReceivable)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.table}>
            <View style={styles.tableRow}>
              <View style={styles.tableColHeader}>
                <Text style={styles.tableCellHeader}>Date</Text>
              </View>
              <View style={styles.tableColDesc}>
                <Text style={styles.tableCellHeader}>Description</Text>
              </View>
              <View style={styles.tableColHeader}>
                <Text style={styles.tableCellHeader}>Amount</Text>
              </View>
            </View>
            {transactions.map((t, index) => (
              <View style={styles.tableRow} key={index}>
                <View style={styles.tableCol}>
                  <Text style={styles.tableCell}>{format(new Date(t.date), 'MMM dd, yyyy')}</Text>
                </View>
                <View style={styles.tableColDesc}>
                  <Text style={styles.tableCell}>{t.description}</Text>
                </View>
                <View style={styles.tableCol}>
                  <Text style={[
                      styles.tableCellRight,
                      t.type === 'INCOME' ? styles.textGreen : styles.textRed
                    ]}>
                    {t.type === 'INCOME' ? '+' : '-'}{formatLKR(Number(t.amount))}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          <Text>Generated via Economic Platform on {format(currentDate, 'PPP')} • Antigravity System</Text>
        </View>
      </Page>
    </Document>
  );
};

export default MonthlyReportPDF;

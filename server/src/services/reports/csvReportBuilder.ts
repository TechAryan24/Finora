import { DetailedReportPayload } from './reportGenerator.service';

export class CSVReportBuilder {
  /**
   * Build a CSV text string from DetailedReportPayload
   */
  buildCSV(data: DetailedReportPayload): string {
    const lines: string[] = [];

    // Header
    lines.push('Finora AI Personal Finance Platform - Executive Report');
    lines.push(`User,${data.user.name} (${data.user.email})`);
    lines.push(`Period,${data.periodLabel}`);
    lines.push(`Generated At,${data.generatedAt}`);
    lines.push('');

    // Metrics Overview
    lines.push('EXECUTIVE SUMMARY METRICS');
    lines.push(`Financial Health Score,${data.metrics.healthScore} / 100 (${data.metrics.healthStatus})`);
    lines.push(`Total Income,${data.user.currency}${data.metrics.totalIncome}`);
    lines.push(`Total Expenses,${data.user.currency}${data.metrics.totalExpenses}`);
    lines.push(`Net Savings,${data.user.currency}${data.metrics.netSavings}`);
    lines.push(`Savings Rate,${data.metrics.savingsRate}%`);
    lines.push(`Transaction Count,${data.metrics.transactionCount}`);
    lines.push(`Budget Status,${data.metrics.budgetStatus}`);
    lines.push(`Spending Trend,${data.metrics.spendingTrend}`);
    lines.push('');

    // AI Summary
    lines.push('AI EXECUTIVE SUMMARY');
    lines.push(`" ${data.aiSummary.replace(/"/g, '""')} "`);
    lines.push('');
    lines.push('AI RECOMMENDATIONS');
    data.aiRecommendations.forEach((rec, idx) => {
      lines.push(`Recommendation ${idx + 1}," ${rec.replace(/"/g, '""')} "`);
    });
    lines.push('');

    // Category Breakdown Table
    lines.push('CATEGORY BREAKDOWN');
    lines.push('Category,Amount,Percentage');
    data.categoryBreakdown.forEach((cat) => {
      lines.push(`"${cat.category.replace(/"/g, '""')}",${data.user.currency}${cat.amount},${cat.percentage}%`);
    });
    lines.push('');

    // Largest Outflows Table
    lines.push('LARGEST TRANSACTIONS');
    lines.push('Merchant / Description,Category,Date,Amount');
    data.largestTransactions.forEach((tx) => {
      lines.push(`"${tx.merchant.replace(/"/g, '""')}","${tx.category.replace(/"/g, '""')}",${tx.date},${data.user.currency}${tx.amount}`);
    });

    return lines.join('\n');
  }
}

export const csvReportBuilder = new CSVReportBuilder();

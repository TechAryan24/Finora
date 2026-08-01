import ExcelJS from 'exceljs';
import { DetailedReportPayload } from './reportGenerator.service';

export class ExcelReportBuilder {
  /**
   * Generate an Excel (.xlsx) workbook buffer
   */
  async buildExcel(data: DetailedReportPayload): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Finora AI Finance Platform';
    workbook.created = new Date();

    // ── Sheet 1: Executive Summary ──────────────────────────────────────────
    const summarySheet = workbook.addWorksheet('Executive Summary');

    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 25 },
      { header: 'Notes', key: 'notes', width: 35 },
    ];

    summarySheet.addRows([
      { metric: 'User Name', value: data.user.name, notes: data.user.email },
      { metric: 'Report Period', value: data.periodLabel, notes: `Generated ${data.generatedAt}` },
      { metric: 'Financial Health Score', value: `${data.metrics.healthScore} / 100`, notes: `Status: ${data.metrics.healthStatus}` },
      { metric: 'Total Income', value: `${data.user.currency} ${data.metrics.totalIncome.toLocaleString()}`, notes: 'Total inflows' },
      { metric: 'Total Expenses', value: `${data.user.currency} ${data.metrics.totalExpenses.toLocaleString()}`, notes: 'Total outflows' },
      { metric: 'Net Savings', value: `${data.user.currency} ${data.metrics.netSavings.toLocaleString()}`, notes: `Savings Rate: ${data.metrics.savingsRate}%` },
      { metric: 'Top Spending Category', value: data.metrics.topCategory, notes: `${data.user.currency} ${data.metrics.topCategoryAmount.toLocaleString()}` },
      { metric: 'Largest Transaction', value: data.metrics.largestTransactionMerchant, notes: `${data.user.currency} ${data.metrics.largestTransactionAmount.toLocaleString()}` },
      { metric: 'Budget Status', value: data.metrics.budgetStatus, notes: data.metrics.spendingTrend },
    ]);

    // Add AI Executive Summary section
    summarySheet.addRow({});
    summarySheet.addRow({ metric: 'AI EXECUTIVE SUMMARY', value: data.aiSummary });
    data.aiRecommendations.forEach((rec, idx) => {
      summarySheet.addRow({ metric: `Recommendation #${idx + 1}`, value: rec });
    });

    // Styling Summary Sheet Header
    summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    summarySheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF635BFF' } };

    // ── Sheet 2: Category Breakdown ─────────────────────────────────────────
    const categorySheet = workbook.addWorksheet('Category Breakdown');
    categorySheet.columns = [
      { header: 'Category Name', key: 'category', width: 30 },
      { header: 'Total Spent', key: 'amount', width: 20 },
      { header: 'Share of Total (%)', key: 'percentage', width: 20 },
    ];

    data.categoryBreakdown.forEach((cat) => {
      categorySheet.addRow({
        category: cat.category,
        amount: `${data.user.currency} ${cat.amount.toLocaleString()}`,
        percentage: `${cat.percentage}%`,
      });
    });

    categorySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    categorySheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF635BFF' } };

    // ── Sheet 3: Largest Transactions ───────────────────────────────────────
    const txSheet = workbook.addWorksheet('Largest Transactions');
    txSheet.columns = [
      { header: 'Merchant / Description', key: 'merchant', width: 35 },
      { header: 'Category', key: 'category', width: 25 },
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Amount', key: 'amount', width: 20 },
    ];

    data.largestTransactions.forEach((tx) => {
      txSheet.addRow({
        merchant: tx.merchant,
        category: tx.category,
        date: tx.date,
        amount: `${data.user.currency} ${tx.amount.toLocaleString()}`,
      });
    });

    txSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    txSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF635BFF' } };

    const arrayBuffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(arrayBuffer);
  }
}

export const excelReportBuilder = new ExcelReportBuilder();

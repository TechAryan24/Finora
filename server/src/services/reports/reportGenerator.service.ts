import { prisma } from '../../prisma/client';
import { geminiService } from '../gemini.service';

export interface ReportDataQuery {
  userId: string;
  startDate: Date;
  endDate: Date;
  timeframe?: string;
  preferences?: Record<string, boolean>;
}

export interface DetailedReportPayload {
  user: {
    name: string;
    email: string;
    currency: string;
  };
  periodLabel: string;
  startDate: string;
  endDate: string;
  generatedAt: string;
  metrics: {
    totalIncome: number;
    totalExpenses: number;
    netSavings: number;
    savingsRate: number;
    transactionCount: number;
    cashFlow: number;
    healthScore: number;
    healthStatus: string;
    topCategory: string;
    topCategoryAmount: number;
    largestTransactionMerchant: string;
    largestTransactionAmount: number;
    budgetStatus: string;
    spendingTrend: string;
  };
  categoryBreakdown: Array<{ category: string; amount: number; percentage: number }>;
  largestTransactions: Array<{ merchant: string; amount: number; category: string; date: string }>;
  aiSummary: string;
  aiRecommendations: string[];
}

export class ReportGeneratorService {
  /**
   * Aggregate all database data and generate AI analysis for a report
   */
  async generateReportData(query: ReportDataQuery): Promise<DetailedReportPayload> {
    const user = await prisma.user.findUnique({
      where: { id: query.userId },
      select: { name: true, email: true, currency: true },
    });

    const userName = user?.name || user?.email?.split('@')[0] || 'Valued User';
    const currency = user?.currency || '₹';

    // 1. Fetch Transactions in Date Range
    const transactions = await prisma.transaction.findMany({
      where: {
        account: { userId: query.userId },
        date: {
          gte: query.startDate,
          lte: query.endDate,
        },
      },
      orderBy: { date: 'desc' },
    });

    let totalIncome = 0;
    let totalExpenses = 0;
    const catMap = new Map<string, number>();

    transactions.forEach((tx: any) => {
      if (tx.type === 'INCOME') {
        totalIncome += tx.amount;
      } else if (tx.type === 'EXPENSE') {
        totalExpenses += tx.amount;
        const current = catMap.get(tx.category) || 0;
        catMap.set(tx.category, current + tx.amount);
      }
    });

    const netSavings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 1000) / 10 : 0;
    const cashFlow = netSavings;

    // Category Breakdown sorted descending
    const categoryBreakdown = Array.from(catMap.entries())
      .map(([category, amount]) => ({
        category,
        amount: Math.round(amount * 100) / 100,
        percentage: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 1000) / 10 : 0,
      }))
      .sort((a: any, b: any) => b.amount - a.amount);

    const topCategoryObj = categoryBreakdown[0] || { category: 'None', amount: 0 };

    // Largest Expense Transactions
    const expenseTxns = transactions.filter((t: any) => t.type === 'EXPENSE').sort((a: any, b: any) => b.amount - a.amount);
    const largestTx = expenseTxns[0];
    const largestTransactions = expenseTxns.slice(0, 5).map((t: any) => ({
      merchant: t.merchant || t.description || 'Transaction',
      amount: t.amount,
      category: t.category,
      date: t.date.toISOString().split('T')[0],
    }));

    // 2. Health Score Snapshot / Dynamic Estimate
    const healthScoreVal = Math.min(100, Math.max(20, Math.round(50 + (savingsRate * 0.4))));
    const healthStatus =
      healthScoreVal >= 80 ? 'Excellent' : healthScoreVal >= 65 ? 'Good' : healthScoreVal >= 50 ? 'Fair' : 'Needs Improvement';

    const budgetStatus = totalExpenses <= totalIncome ? 'Within Budget' : 'Over Budget';
    const spendingTrend = netSavings >= 0 ? '↑ Positive Cash Flow' : '↓ Negative Cash Flow';

    const periodLabel = `${query.startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} – ${query.endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

    // 3. AI Executive Summary & Recommendations Generation
    let aiSummary = 'You maintained healthy spending habits this period. Expenses remained manageable relative to your cash flow.';
    let aiRecommendations = [
      'Maintain your current savings cadence to strengthen your emergency buffer.',
      'Review top spending categories regularly to optimize discretionary outflows.',
      'Allocate surplus net savings toward long-term financial growth goals.',
    ];

    try {
      const prompt = `
You are Finora's Executive Financial Intelligence Advisor.
Generate a 2-sentence executive summary and 3 bullet point actionable recommendations for the following user report:

User: ${userName}
Period: ${periodLabel}
Total Income: ${currency}${totalIncome.toLocaleString()}
Total Expenses: ${currency}${totalExpenses.toLocaleString()}
Net Savings: ${currency}${netSavings.toLocaleString()}
Savings Rate: ${savingsRate}%
Top Category: ${topCategoryObj.category} (${currency}${topCategoryObj.amount.toLocaleString()})
Health Score: ${healthScoreVal}/100 (${healthStatus})

Return ONLY a clean JSON object in this format:
{
  "summary": "2 concise sentences summarizing financial performance.",
  "recommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3"]
}
`;
      const aiResponseText = await geminiService.generateText(prompt, 'ExecutiveReportAI', 12000);
      const parsed = geminiService.extractJSON<{ summary: string; recommendations: string[] }>(aiResponseText);
      if (parsed?.summary) {
        aiSummary = parsed.summary;
      }
      if (parsed?.recommendations && Array.isArray(parsed.recommendations)) {
        aiRecommendations = parsed.recommendations.slice(0, 3);
      }
    } catch (aiErr) {
      console.warn('[ReportGeneratorService] AI generation fallback:', aiErr);
    }

    return {
      user: {
        name: userName,
        email: user?.email || '',
        currency,
      },
      periodLabel,
      startDate: query.startDate.toISOString().split('T')[0],
      endDate: query.endDate.toISOString().split('T')[0],
      generatedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      metrics: {
        totalIncome: Math.round(totalIncome * 100) / 100,
        totalExpenses: Math.round(totalExpenses * 100) / 100,
        netSavings: Math.round(netSavings * 100) / 100,
        savingsRate,
        transactionCount: transactions.length,
        cashFlow: Math.round(cashFlow * 100) / 100,
        healthScore: healthScoreVal,
        healthStatus,
        topCategory: topCategoryObj.category,
        topCategoryAmount: Math.round(topCategoryObj.amount * 100) / 100,
        largestTransactionMerchant: largestTx ? (largestTx.merchant || largestTx.description || 'N/A') : 'N/A',
        largestTransactionAmount: largestTx ? largestTx.amount : 0,
        budgetStatus,
        spendingTrend,
      },
      categoryBreakdown,
      largestTransactions,
      aiSummary,
      aiRecommendations,
    };
  }
}

export const reportGeneratorService = new ReportGeneratorService();

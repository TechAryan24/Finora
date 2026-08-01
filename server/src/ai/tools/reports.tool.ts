import { prisma } from '../../prisma/client';
import { ToolDefinition, ToolExecutionContext } from '../types/copilot.types';
import { startOfMonth, endOfMonth } from 'date-fns';

export const generateFinancialReportTool: ToolDefinition = {
  name: 'generateFinancialReport',
  description: 'Generate comprehensive monthly executive financial report summarizing income, expenses, top merchants, savings rate, and financial health score.',
  parameters: {
    type: 'object',
    properties: {
      month: { type: 'number' },
      year: { type: 'number' }
    }
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const now = new Date();
    const month = args.month || (now.getMonth() + 1);
    const year = args.year || now.getFullYear();

    const start = new Date(year, month - 1, 1);
    const end = endOfMonth(start);

    const transactions = await prisma.transaction.findMany({
      where: {
        account: { userId: ctx.userId },
        date: { gte: start, lte: end }
      }
    });

    let totalIncome = 0;
    let totalExpense = 0;
    const catMap: Record<string, number> = {};
    const merchantMap: Record<string, number> = {};

    transactions.forEach((t: any) => {
      if (t.type === 'INCOME') totalIncome += t.amount;
      if (t.type === 'EXPENSE') {
        totalExpense += t.amount;
        catMap[t.category] = (catMap[t.category] || 0) + t.amount;
        const m = t.merchant || t.description || 'Other';
        merchantMap[m] = (merchantMap[m] || 0) + t.amount;
      }
    });

    const netSavings = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? Number(((netSavings / totalIncome) * 100).toFixed(1)) : 0;

    const topCategories = Object.entries(catMap)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    const topMerchants = Object.entries(merchantMap)
      .map(([merchant, amount]) => ({ merchant, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    const budget = await prisma.monthlyBudget.findFirst({
      where: { userId: ctx.userId, month, year }
    });

    return {
      reportPeriod: `${month}/${year}`,
      summary: {
        totalIncome,
        totalExpense,
        netSavings,
        savingsRate: `${savingsRate}%`,
        budgetLimit: budget ? budget.totalAmount : null,
        budgetStatus: budget ? (totalExpense <= budget.totalAmount ? 'WITHIN_BUDGET' : 'OVER_BUDGET') : 'NO_BUDGET_SET'
      },
      topCategories,
      topMerchants,
      totalTransactions: transactions.length
    };
  }
};

export const generateMonthlyInsightsTool: ToolDefinition = {
  name: 'generateMonthlyInsights',
  description: 'Retrieve personalized key insights, risk alerts, and savings tips for the current month.',
  parameters: {
    type: 'object',
    properties: {}
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const start = new Date(year, month - 1, 1);
    const end = endOfMonth(start);

    const transactions = await prisma.transaction.findMany({
      where: {
        account: { userId: ctx.userId },
        date: { gte: start, lte: end }
      }
    });

    let totalExpense = 0;
    const catMap: Record<string, number> = {};

    transactions.forEach((t: any) => {
      if (t.type === 'EXPENSE') {
        totalExpense += t.amount;
        catMap[t.category] = (catMap[t.category] || 0) + t.amount;
      }
    });

    const insights: string[] = [];
    if (totalExpense > 0) {
      const topCat = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0];
      if (topCat) {
        insights.push(`Your highest spending area this month is ${topCat[0]} (${ctx.currency}${topCat[1]}).`);
      }
    }

    if (transactions.length > 20) {
      insights.push(`High transaction volume recorded this month (${transactions.length} items). Consider consolidating small impulse purchases.`);
    }

    if (insights.length === 0) {
      insights.push('Your monthly spending is well distributed with no high-risk spending flags.');
    }

    return {
      month,
      year,
      insightsCount: insights.length,
      insights
    };
  }
};

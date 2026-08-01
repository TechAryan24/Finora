import { prisma } from '../../prisma/client';
import { ToolDefinition, ToolExecutionContext } from '../types/copilot.types';
import { endOfMonth, subMonths } from 'date-fns';

export const getFinancialHealthTool: ToolDefinition = {
  name: 'getFinancialHealth',
  description: 'Retrieve user financial health score, breakdown pillars, confidence level, and actionable recommendations.',
  parameters: {
    type: 'object',
    properties: {}
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    // 1. Fetch latest snapshot from DB
    const latestSnapshot = await prisma.healthScoreSnapshot.findFirst({
      where: { userId: ctx.userId },
      orderBy: [{ year: 'desc' }, { month: 'desc' }]
    });

    // 2. Fetch past 3 months transactions and accounts for quick calculation
    const threeMonthsAgo = subMonths(now, 3);
    const transactions = await prisma.transaction.findMany({
      where: {
        account: { userId: ctx.userId },
        date: { gte: threeMonthsAgo }
      }
    });

    const accounts = await prisma.account.findMany({
      where: { userId: ctx.userId, isArchived: false }
    });

    let incomeTotal = 0;
    let expenseTotal = 0;

    transactions.forEach((t: any) => {
      if (t.type === 'INCOME') incomeTotal += t.amount;
      if (t.type === 'EXPENSE') expenseTotal += t.amount;
    });

    const savingsRate = incomeTotal > 0 ? Number((((incomeTotal - expenseTotal) / incomeTotal) * 100).toFixed(1)) : 0;
    const totalBalance = accounts.reduce((sum: number, a: any) => sum + a.currentBalance, 0);

    const calculatedScore = latestSnapshot ? latestSnapshot.score : Math.max(30, Math.min(100, Math.round(50 + savingsRate * 0.5 + (totalBalance > 1000 ? 15 : 5))));

    return {
      month: latestSnapshot ? latestSnapshot.month : currentMonth,
      year: latestSnapshot ? latestSnapshot.year : currentYear,
      overallScore: calculatedScore,
      scoreGrade: calculatedScore >= 80 ? 'Excellent' : calculatedScore >= 65 ? 'Good' : calculatedScore >= 50 ? 'Fair' : 'Needs Improvement',
      confidence: latestSnapshot ? latestSnapshot.confidence : 'Medium',
      metrics: {
        savingsRate: `${savingsRate}%`,
        totalBalance: `${ctx.currency}${totalBalance}`,
        threeMonthIncome: `${ctx.currency}${incomeTotal}`,
        threeMonthExpense: `${ctx.currency}${expenseTotal}`
      },
      breakdown: latestSnapshot?.breakdown || {
        savingsRateScore: Math.min(100, Math.max(0, savingsRate * 2)),
        budgetDisciplineScore: 75,
        emergencyFundScore: totalBalance > 5000 ? 90 : 40
      },
      recommendation: savingsRate < 20 
        ? 'Try to increase savings rate to at least 20% by auditing recurring monthly subscriptions.'
        : 'Solid savings rate! Consider moving excess cash buffer into targeted high-yield goals.'
    };
  }
};

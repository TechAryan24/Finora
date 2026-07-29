import { prisma } from '../../prisma/client';
import { UserIntent } from '../types/copilot.types';
import { subMonths, startOfMonth, endOfMonth } from 'date-fns';

export class RAGEngine {
  /**
   * Perform high-precision low-token database retrieval targeted specifically to user intent.
   */
  static async retrieveRelevantRecords(userId: string, intent: UserIntent, query: string) {
    const now = new Date();
    const startDate = startOfMonth(now);
    const endDate = endOfMonth(now);

    switch (intent) {
      case 'TRANSACTION_SEARCH': {
        const matchingTx = await prisma.transaction.findMany({
          where: {
            account: { userId },
            OR: [
              { merchant: { contains: query, mode: 'insensitive' } },
              { description: { contains: query, mode: 'insensitive' } },
              { category: { contains: query, mode: 'insensitive' } }
            ]
          },
          take: 15,
          orderBy: { date: 'desc' },
          select: {
            id: true,
            amount: true,
            type: true,
            category: true,
            merchant: true,
            date: true
          }
        });
        return { type: 'transactions', data: matchingTx };
      }

      case 'BUDGET_QUERY': {
        const budget = await prisma.monthlyBudget.findFirst({
          where: { userId, month: now.getMonth() + 1, year: now.getFullYear() },
          include: { categories: true }
        });
        return { type: 'budget', data: budget };
      }

      case 'SAVINGS_GOAL': {
        const goals = await (prisma as any).goal.findMany({
          where: { userId },
          orderBy: { createdAt: 'desc' }
        });
        return { type: 'goals', data: goals };
      }

      case 'RECEIPT_ANALYSIS': {
        const recentScans = await prisma.receiptScan.findMany({
          where: { userId },
          orderBy: { scannedAt: 'desc' },
          take: 3
        });
        return { type: 'receipts', data: recentScans };
      }

      default: {
        const topExpenses = await prisma.transaction.findMany({
          where: { account: { userId }, type: 'EXPENSE', date: { gte: startDate, lte: endDate } },
          take: 10,
          orderBy: { amount: 'desc' },
          select: { amount: true, category: true, merchant: true, date: true }
        });
        return { type: 'topExpenses', data: topExpenses };
      }
    }
  }
}

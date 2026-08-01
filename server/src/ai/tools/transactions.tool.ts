import { z } from 'zod';
import { prisma } from '../../prisma/client';
import { ToolDefinition, ToolExecutionContext } from '../types/copilot.types';
import { startOfMonth, endOfMonth, parseISO, subMonths } from 'date-fns';

export const getTransactionsTool: ToolDefinition = {
  name: 'getTransactions',
  description: 'Retrieve transactions for the user filtered by optional date range, account, type, or category.',
  parameters: {
    type: 'object',
    properties: {
      startDate: { type: 'string', description: 'ISO start date (e.g. YYYY-MM-DD)' },
      endDate: { type: 'string', description: 'ISO end date (e.g. YYYY-MM-DD)' },
      type: { type: 'string', enum: ['INCOME', 'EXPENSE', 'TRANSFER'] },
      category: { type: 'string', description: 'Transaction category e.g. Groceries, Food & Dining' },
      limit: { type: 'number', description: 'Max number of transactions to return (default 20)' }
    }
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const limit = Math.min(args.limit || 20, 100);
    const where: any = {
      account: { userId: ctx.userId }
    };

    if (args.type) where.type = args.type;
    if (args.category) where.category = { contains: args.category, mode: 'insensitive' };
    
    if (args.startDate || args.endDate) {
      where.date = {};
      if (args.startDate) where.date.gte = parseISO(args.startDate);
      if (args.endDate) where.date.lte = parseISO(args.endDate);
    } else {
      // Default to current month if no date range specified
      const now = new Date();
      where.date = {
        gte: startOfMonth(now),
        lte: endOfMonth(now)
      };
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      take: limit,
      include: {
        account: {
          select: { name: true, type: true }
        }
      }
    });

    return transactions.map((t: any) => ({
      id: t.id,
      accountName: t.account.name,
      amount: t.amount,
      type: t.type,
      category: t.category,
      merchant: t.merchant || t.description || 'Unknown',
      date: t.date.toISOString().split('T')[0],
      notes: t.notes
    }));
  }
};

export const searchTransactionsTool: ToolDefinition = {
  name: 'searchTransactions',
  description: 'Search user transactions by merchant name, description keywords, or tags.',
  parameters: {
    type: 'object',
    properties: {
      query: { type: 'string', description: 'Search term for merchant, description, or notes' },
      limit: { type: 'number', description: 'Max items to return' }
    },
    required: ['query']
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const limit = Math.min(args.limit || 15, 50);
    const query = args.query.trim();

    const transactions = await prisma.transaction.findMany({
      where: {
        account: { userId: ctx.userId },
        OR: [
          { merchant: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { category: { contains: query, mode: 'insensitive' } },
          { notes: { contains: query, mode: 'insensitive' } },
          { tags: { has: query } }
        ]
      },
      orderBy: { date: 'desc' },
      take: limit,
      include: {
        account: { select: { name: true } }
      }
    });

    return transactions.map((t: any) => ({
      id: t.id,
      accountName: t.account.name,
      amount: t.amount,
      type: t.type,
      category: t.category,
      merchant: t.merchant || t.description,
      date: t.date.toISOString().split('T')[0]
    }));
  }
};

export const getExpenseSummaryTool: ToolDefinition = {
  name: 'getExpenseSummary',
  description: 'Calculate total expense and category breakdown for a given month and year.',
  parameters: {
    type: 'object',
    properties: {
      month: { type: 'number', description: 'Month number 1-12' },
      year: { type: 'number', description: 'Year e.g. 2026' }
    }
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const now = new Date();
    const month = args.month || (now.getMonth() + 1);
    const year = args.year || now.getFullYear();

    const startDate = new Date(year, month - 1, 1);
    const endDate = endOfMonth(startDate);

    const transactions = await prisma.transaction.findMany({
      where: {
        account: { userId: ctx.userId },
        type: 'EXPENSE',
        date: { gte: startDate, lte: endDate }
      }
    });

    let totalExpense = 0;
    const categoryMap: Record<string, number> = {};

    transactions.forEach((t: any) => {
      totalExpense += t.amount;
      const cat = t.category || 'Uncategorized';
      categoryMap[cat] = (categoryMap[cat] || 0) + t.amount;
    });

    const categoryBreakdown = Object.entries(categoryMap)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalExpense > 0 ? Number(((amount / totalExpense) * 100).toFixed(1)) : 0
      }))
      .sort((a, b) => b.amount - a.amount);

    return {
      month,
      year,
      totalExpense,
      transactionCount: transactions.length,
      categoryBreakdown
    };
  }
};

export const getIncomeSummaryTool: ToolDefinition = {
  name: 'getIncomeSummary',
  description: 'Calculate total income for a given month and year.',
  parameters: {
    type: 'object',
    properties: {
      month: { type: 'number', description: 'Month number 1-12' },
      year: { type: 'number', description: 'Year e.g. 2026' }
    }
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const now = new Date();
    const month = args.month || (now.getMonth() + 1);
    const year = args.year || now.getFullYear();

    const startDate = new Date(year, month - 1, 1);
    const endDate = endOfMonth(startDate);

    const transactions = await prisma.transaction.findMany({
      where: {
        account: { userId: ctx.userId },
        type: 'INCOME',
        date: { gte: startDate, lte: endDate }
      }
    });

    let totalIncome = 0;
    const categoryMap: Record<string, number> = {};

    transactions.forEach((t: any) => {
      totalIncome += t.amount;
      const cat = t.category || 'Salary / General';
      categoryMap[cat] = (categoryMap[cat] || 0) + t.amount;
    });

    return {
      month,
      year,
      totalIncome,
      transactionCount: transactions.length,
      sources: Object.entries(categoryMap).map(([source, amount]) => ({ source, amount }))
    };
  }
};

export const searchMerchantTool: ToolDefinition = {
  name: 'searchMerchant',
  description: 'Analyze all transactions for a specific merchant name (e.g. Amazon, Uber, DMart).',
  parameters: {
    type: 'object',
    properties: {
      merchantName: { type: 'string', description: 'Exact or partial merchant name' }
    },
    required: ['merchantName']
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const merchantName = args.merchantName.trim();

    const transactions = await prisma.transaction.findMany({
      where: {
        account: { userId: ctx.userId },
        OR: [
          { merchant: { contains: merchantName, mode: 'insensitive' } },
          { description: { contains: merchantName, mode: 'insensitive' } }
        ]
      },
      orderBy: { date: 'desc' }
    });

    const totalSpent = transactions
      .filter((t: any) => t.type === 'EXPENSE')
      .reduce((sum: number, t: any) => sum + t.amount, 0);

    return {
      merchantName,
      totalTransactions: transactions.length,
      totalSpent,
      averageTransaction: transactions.length > 0 ? Number((totalSpent / transactions.length).toFixed(2)) : 0,
      recentTransactions: transactions.slice(0, 10).map((t: any) => ({
        amount: t.amount,
        date: t.date.toISOString().split('T')[0],
        category: t.category,
        accountName: t.accountId
      }))
    };
  }
};

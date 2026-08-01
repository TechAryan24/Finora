import { prisma } from '../../prisma/client';
import { ToolDefinition, ToolExecutionContext } from '../types/copilot.types';
import { endOfMonth } from 'date-fns';

export const getBudgetsTool: ToolDefinition = {
  name: 'getBudgets',
  description: 'Fetch monthly budget status and category limits for current or specific month/year.',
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

    const budget = await prisma.monthlyBudget.findFirst({
      where: { userId: ctx.userId, month, year },
      include: { categories: true }
    });

    if (!budget) {
      return {
        month,
        year,
        hasBudget: false,
        message: `No budget found for ${month}/${year}.`
      };
    }

    // Calculate actual spending in this month per category
    const startDate = new Date(year, month - 1, 1);
    const endDate = endOfMonth(startDate);

    const actualExpenses = await prisma.transaction.findMany({
      where: {
        account: { userId: ctx.userId },
        type: 'EXPENSE',
        date: { gte: startDate, lte: endDate }
      }
    });

    const categorySpendMap: Record<string, number> = {};
    let totalActualSpent = 0;

    actualExpenses.forEach((t: any) => {
      totalActualSpent += t.amount;
      const cat = t.category || 'General';
      categorySpendMap[cat] = (categorySpendMap[cat] || 0) + t.amount;
    });

    const categoriesWithSpend = budget.categories.map((c: any) => {
      const spent = categorySpendMap[c.category] || 0;
      const remaining = c.limit - spent;
      return {
        id: c.id,
        category: c.category,
        limit: c.limit,
        spent,
        remaining,
        isOverBudget: spent > c.limit,
        percentageUsed: c.limit > 0 ? Number(((spent / c.limit) * 100).toFixed(1)) : 0
      };
    });

    return {
      id: budget.id,
      budgetName: budget.name,
      month,
      year,
      totalLimit: budget.totalAmount,
      totalSpent: totalActualSpent,
      totalRemaining: budget.totalAmount - totalActualSpent,
      hasBudget: true,
      categories: categoriesWithSpend
    };
  }
};

export const createBudgetTool: ToolDefinition = {
  name: 'createBudget',
  description: 'Create a new monthly budget with total amount and category limits.',
  parameters: {
    type: 'object',
    properties: {
      month: { type: 'number', description: 'Month 1-12' },
      year: { type: 'number', description: 'Year 2026' },
      totalAmount: { type: 'number', description: 'Total monthly budget limit' },
      categories: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            category: { type: 'string' },
            limit: { type: 'number' }
          },
          required: ['category', 'limit']
        }
      }
    },
    required: ['month', 'year', 'totalAmount']
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const { month, year, totalAmount, categories = [] } = args;

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const name = `${monthNames[month - 1]} ${year} Budget`;

    // Upsert monthly budget
    const budget = await prisma.monthlyBudget.upsert({
      where: {
        userId_month_year: { userId: ctx.userId, month, year }
      },
      update: { totalAmount },
      create: {
        userId: ctx.userId,
        name,
        month,
        year,
        totalAmount
      }
    });

    // Create category budgets
    for (const cat of categories) {
      await prisma.categoryBudget.upsert({
        where: {
          budgetId_category: { budgetId: budget.id, category: cat.category }
        },
        update: { limit: cat.limit },
        create: {
          budgetId: budget.id,
          category: cat.category,
          limit: cat.limit
        }
      });
    }

    return {
      success: true,
      message: `Budget successfully created/updated for ${monthNames[month - 1]} ${year} with total limit of ${ctx.currency}${totalAmount}.`,
      budgetId: budget.id
    };
  }
};

export const updateBudgetTool: ToolDefinition = {
  name: 'updateBudget',
  description: 'Update limit for a specific category in current budget.',
  parameters: {
    type: 'object',
    properties: {
      category: { type: 'string', description: 'Category name e.g. Groceries' },
      limit: { type: 'number', description: 'New budget limit amount' },
      month: { type: 'number' },
      year: { type: 'number' }
    },
    required: ['category', 'limit']
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const now = new Date();
    const month = args.month || (now.getMonth() + 1);
    const year = args.year || now.getFullYear();

    const budget = await prisma.monthlyBudget.findFirst({
      where: { userId: ctx.userId, month, year }
    });

    if (!budget) {
      throw new Error(`No budget exists for ${month}/${year}. Create one first.`);
    }

    await prisma.categoryBudget.upsert({
      where: {
        budgetId_category: { budgetId: budget.id, category: args.category }
      },
      update: { limit: args.limit },
      create: { budgetId: budget.id, category: args.category, limit: args.limit }
    });

    return {
      success: true,
      message: `Updated ${args.category} limit to ${ctx.currency}${args.limit} for budget ${budget.name}.`
    };
  }
};

export const compareCategoriesTool: ToolDefinition = {
  name: 'compareCategories',
  description: 'Compare spending across top categories for current vs previous month.',
  parameters: {
    type: 'object',
    properties: {}
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const now = new Date();
    const currMonth = now.getMonth() + 1;
    const currYear = now.getFullYear();

    const prevDate = new Date(currYear, currMonth - 2, 1);
    const prevMonth = prevDate.getMonth() + 1;
    const prevYear = prevDate.getFullYear();

    const currStart = new Date(currYear, currMonth - 1, 1);
    const currEnd = endOfMonth(currStart);

    const prevStart = new Date(prevYear, prevMonth - 1, 1);
    const prevEnd = endOfMonth(prevStart);

    const currExpenses = await prisma.transaction.findMany({
      where: {
        account: { userId: ctx.userId },
        type: 'EXPENSE',
        date: { gte: currStart, lte: currEnd }
      }
    });

    const prevExpenses = await prisma.transaction.findMany({
      where: {
        account: { userId: ctx.userId },
        type: 'EXPENSE',
        date: { gte: prevStart, lte: prevEnd }
      }
    });

    const currMap: Record<string, number> = {};
    const prevMap: Record<string, number> = {};

    currExpenses.forEach((t: any) => { currMap[t.category] = (currMap[t.category] || 0) + t.amount; });
    prevExpenses.forEach((t: any) => { prevMap[t.category] = (prevMap[t.category] || 0) + t.amount; });

    const allCategories = Array.from(new Set([...Object.keys(currMap), ...Object.keys(prevMap)]));

    const comparison = allCategories.map(category => {
      const current = currMap[category] || 0;
      const previous = prevMap[category] || 0;
      const diff = current - previous;
      const percentChange = previous > 0 ? Number(((diff / previous) * 100).toFixed(1)) : 0;
      return {
        category,
        current,
        previous,
        diff,
        percentChange
      };
    }).sort((a, b) => b.current - a.current);

    return {
      currentPeriod: `${currMonth}/${currYear}`,
      previousPeriod: `${prevMonth}/${prevYear}`,
      comparison
    };
  }
};

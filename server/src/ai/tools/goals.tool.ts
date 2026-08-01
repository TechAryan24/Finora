import { prisma } from '../../prisma/client';
import { ToolDefinition, ToolExecutionContext } from '../types/copilot.types';

export const getSavingsTool: ToolDefinition = {
  name: 'getSavings',
  description: 'Calculate net liquid savings, savings rate, and cash balance across all accounts.',
  parameters: {
    type: 'object',
    properties: {}
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const accounts = await prisma.account.findMany({
      where: { userId: ctx.userId, isArchived: false }
    });

    let totalLiquidBalance = 0;
    let savingsBalance = 0;

    accounts.forEach((a: any) => {
      totalLiquidBalance += a.currentBalance;
      if (a.type === 'SAVINGS') {
        savingsBalance += a.currentBalance;
      }
    });

    const goals = await (prisma as any).goal.findMany({
      where: { userId: ctx.userId }
    });

    const totalTargetGoals = goals.reduce((sum: number, g: any) => sum + g.targetAmount, 0);
    const totalCurrentGoals = goals.reduce((sum: number, g: any) => sum + g.currentAmount, 0);

    return {
      totalLiquidBalance,
      savingsBalance,
      accountCount: accounts.length,
      goalsCount: goals.length,
      totalTargetGoals,
      totalCurrentGoals,
      goalProgressPercentage: totalTargetGoals > 0 ? Number(((totalCurrentGoals / totalTargetGoals) * 100).toFixed(1)) : 0
    };
  }
};

export const getGoalsTool: ToolDefinition = {
  name: 'getGoals',
  description: 'List user financial savings and purchase goals with target amounts and progress.',
  parameters: {
    type: 'object',
    properties: {}
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const goals = await (prisma as any).goal.findMany({
      where: { userId: ctx.userId },
      orderBy: { createdAt: 'desc' }
    });

    return goals.map((g: any) => ({
      id: g.id,
      title: g.title,
      targetAmount: g.targetAmount,
      currentAmount: g.currentAmount,
      category: g.category,
      targetDate: g.targetDate ? g.targetDate.toISOString().split('T')[0] : null,
      isCompleted: g.isCompleted,
      progressPercentage: g.targetAmount > 0 ? Number(((g.currentAmount / g.targetAmount) * 100).toFixed(1)) : 0,
      remainingAmount: Math.max(0, g.targetAmount - g.currentAmount)
    }));
  }
};

export const createGoalTool: ToolDefinition = {
  name: 'createGoal',
  description: 'Create a new financial goal (e.g. Vacation Fund, Emergency Fund).',
  parameters: {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Goal title e.g. Summer Vacation' },
      targetAmount: { type: 'number', description: 'Target money goal' },
      currentAmount: { type: 'number', description: 'Initial balance contributed' },
      category: { type: 'string' },
      targetDate: { type: 'string', description: 'Target date YYYY-MM-DD' }
    },
    required: ['title', 'targetAmount']
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const { title, targetAmount, currentAmount = 0, category = 'General', targetDate } = args;

    const goal = await (prisma as any).goal.create({
      data: {
        userId: ctx.userId,
        title,
        targetAmount,
        currentAmount,
        category,
        targetDate: targetDate ? new Date(targetDate) : null,
        isCompleted: currentAmount >= targetAmount
      }
    });

    return {
      success: true,
      message: `Goal "${goal.title}" created with target ${ctx.currency}${goal.targetAmount}.`,
      goal: {
        id: goal.id,
        title: goal.title,
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount,
        progressPercentage: Number(((goal.currentAmount / goal.targetAmount) * 100).toFixed(1))
      }
    };
  }
};

export const updateGoalTool: ToolDefinition = {
  name: 'updateGoal',
  description: 'Deposit or update current saved amount for an existing goal.',
  parameters: {
    type: 'object',
    properties: {
      goalId: { type: 'string', description: 'Goal ID' },
      depositAmount: { type: 'number', description: 'Amount to add to goal balance' },
      newCurrentAmount: { type: 'number', description: 'Directly set total saved amount' }
    },
    required: ['goalId']
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const { goalId, depositAmount, newCurrentAmount } = args;

    const existingGoal = await (prisma as any).goal.findFirst({
      where: { id: goalId, userId: ctx.userId }
    });

    if (!existingGoal) {
      throw new Error(`Goal with ID ${goalId} not found.`);
    }

    let updatedAmount = existingGoal.currentAmount;
    if (depositAmount) {
      updatedAmount += depositAmount;
    } else if (newCurrentAmount !== undefined) {
      updatedAmount = newCurrentAmount;
    }

    const isCompleted = updatedAmount >= existingGoal.targetAmount;

    const updated = await (prisma as any).goal.update({
      where: { id: goalId },
      data: {
        currentAmount: updatedAmount,
        isCompleted
      }
    });

    return {
      success: true,
      message: `Updated goal "${updated.title}". New balance: ${ctx.currency}${updated.currentAmount}/${ctx.currency}${updated.targetAmount}.`,
      goal: updated
    };
  }
};

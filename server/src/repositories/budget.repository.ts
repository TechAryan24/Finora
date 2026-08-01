import { prisma } from '../prisma/client';
import { CreateMonthlyBudgetDTO, UpdateMonthlyBudgetDTO } from '../types/budget.types';

export class BudgetRepository {
  /**
   * Find monthly budget plan for a user for a specific month and year
   */
  async findMonthlyBudget(userId: string, month: number, year: number) {
    return prisma.monthlyBudget.findUnique({
      where: {
        userId_month_year: {
          userId,
          month,
          year,
        },
      },
      include: {
        categories: {
          orderBy: { createdAt: 'asc' },
        },
        budgetAccounts: {
          include: {
            account: true,
          },
        },
      },
    });
  }

  /**
   * Create or update monthly budget plan
   */
  async upsertMonthlyBudget(userId: string, data: CreateMonthlyBudgetDTO) {
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const defaultName = `${monthNames[data.month - 1]} ${data.year} Budget`;
    const name = data.name || defaultName;

    // Use transaction to update monthly budget and linked budget accounts
    return prisma.$transaction(async (tx: any) => {
      const budget = await tx.monthlyBudget.upsert({
        where: {
          userId_month_year: {
            userId,
            month: data.month,
            year: data.year,
          },
        },
        update: {
          name,
          totalAmount: data.totalAmount,
          notes: data.notes,
        },
        create: {
          userId,
          name,
          totalAmount: data.totalAmount,
          month: data.month,
          year: data.year,
          notes: data.notes,
        },
      });

      // Update linked accounts if accountIds array provided
      if (data.accountIds !== undefined) {
        await tx.budgetAccount.deleteMany({
          where: { budgetId: budget.id },
        });

        if (data.accountIds.length > 0) {
          await tx.budgetAccount.createMany({
            data: data.accountIds.map((accId) => ({
              budgetId: budget.id,
              accountId: accId,
            })),
          });
        }
      }

      // Add categories if provided
      if (data.categories && data.categories.length > 0) {
        for (const cat of data.categories) {
          await tx.categoryBudget.upsert({
            where: {
              budgetId_category: {
                budgetId: budget.id,
                category: cat.category,
              },
            },
            update: { limit: cat.limit },
            create: {
              budgetId: budget.id,
              category: cat.category,
              limit: cat.limit,
            },
          });
        }
      }

      return tx.monthlyBudget.findUnique({
        where: { id: budget.id },
        include: {
          categories: true,
          budgetAccounts: {
            include: {
              account: true,
            },
          },
        },
      });
    });
  }

  /**
   * Update category limit within a monthly budget
   */
  async upsertCategoryBudget(budgetId: string, category: string, limit: number) {
    return prisma.categoryBudget.upsert({
      where: {
        budgetId_category: {
          budgetId,
          category,
        },
      },
      update: { limit },
      create: {
        budgetId,
        category,
        limit,
      },
    });
  }

  /**
   * Find single category budget by ID
   */
  async findCategoryBudgetById(id: string) {
    return prisma.categoryBudget.findUnique({
      where: { id },
      include: { budget: true },
    });
  }

  /**
   * Update category budget by ID
   */
  async updateCategoryBudget(id: string, limit: number) {
    return prisma.categoryBudget.update({
      where: { id },
      data: { limit },
    });
  }

  /**
   * Delete category budget by ID
   */
  async deleteCategoryBudget(id: string) {
    return prisma.categoryBudget.delete({
      where: { id },
    });
  }

  /**
   * Fetch expense transactions for spending calculations
   */
  async getExpenseTransactionsForPeriod(userId: string, startDate: Date, endDate: Date, accountIds?: string[]) {
    const where: any = {
      account: { userId },
      type: 'EXPENSE',
      date: {
        gte: startDate,
        lte: endDate,
      },
    };

    if (accountIds && accountIds.length > 0) {
      where.accountId = { in: accountIds };
    }

    return prisma.transaction.findMany({
      where,
      select: {
        id: true,
        amount: true,
        category: true,
        merchant: true,
        description: true,
        date: true,
        accountId: true,
        account: {
          select: { name: true },
        },
      },
      orderBy: { date: 'desc' },
    });
  }
}

export const budgetRepository = new BudgetRepository();

import { prisma } from '../prisma/client';
import { notificationService } from './notification.service';

export class AIEventService {
  /**
   * Dispatch transaction events to AI, analytics, budget, and notification systems
   */
  static async emitTransactionCreated(userId: string, transaction: any) {
    console.log(`[AIEventService] Event 'Transaction Created' emitted for User: ${userId}, Transaction ID: ${transaction.id}`);
    
    // Asynchronous notification and budget checks
    this.checkNotificationsAndTriggers(userId, transaction);

    this.refreshAnalytics(userId);
    this.recalculateHealthScore(userId);
    this.updateForecast(userId);
    this.updateCopilotContext(userId, 'TRANSACTION_CREATED', transaction);
  }

  static async emitTransactionUpdated(userId: string, transaction: any) {
    console.log(`[AIEventService] Event 'Transaction Updated' emitted for User: ${userId}, Transaction ID: ${transaction.id}`);
    this.refreshAnalytics(userId);
    this.recalculateHealthScore(userId);
    this.updateCopilotContext(userId, 'TRANSACTION_UPDATED', transaction);
  }

  static async emitTransactionDeleted(userId: string, transactionId: string) {
    console.log(`[AIEventService] Event 'Transaction Deleted' emitted for User: ${userId}, Transaction ID: ${transactionId}`);
    this.refreshAnalytics(userId);
    this.recalculateHealthScore(userId);
  }

  /**
   * Check user notification preferences and emit notifications
   */
  private static async checkNotificationsAndTriggers(userId: string, transaction: any) {
    try {
      const prefs = await prisma.userPreference.findUnique({ where: { userId } });
      if (!prefs) return;

      // 1. Large Expense Alert (Threshold: >= 5000)
      if (
        transaction.type === 'EXPENSE' &&
        transaction.amount >= 5000 &&
        prefs.largeExpenseAlerts
      ) {
        await notificationService.createNotification(
          userId,
          'LARGE_EXPENSE',
          'Large Expense Detected',
          `An expense of ${transaction.amount.toLocaleString()} was logged for ${transaction.merchant || transaction.category}.`,
          '/transactions'
        );
      }

      // 2. Budget Alert Check
      if (transaction.type === 'EXPENSE' && prefs.budgetAlerts && transaction.category) {
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();

        const monthlyBudget = await prisma.monthlyBudget.findFirst({
          where: {
            userId,
            month,
            year,
          },
          include: {
            categories: true,
          },
        });

        if (monthlyBudget) {
          const categoryBudget = monthlyBudget.categories.find(
            (c: any) => c.category.toLowerCase() === transaction.category.toLowerCase()
          );

          if (categoryBudget && categoryBudget.limit > 0) {
            const startOfMonth = new Date(year, month - 1, 1);
            const endOfMonth = new Date(year, month, 0, 23, 59, 59);

            const totalSpentResult = await prisma.transaction.aggregate({
              where: {
                account: { userId },
                type: 'EXPENSE',
                category: transaction.category,
                date: {
                  gte: startOfMonth,
                  lte: endOfMonth,
                },
              },
              _sum: { amount: true },
            });

            const totalSpent = totalSpentResult._sum?.amount || 0;
            const ratio = totalSpent / categoryBudget.limit;

            if (ratio >= 1.0) {
              await notificationService.createNotification(
                userId,
                'BUDGET_ALERT',
                'Budget Limit Exceeded',
                `You have exceeded your monthly budget for "${transaction.category}" (${Math.round(ratio * 100)}% spent).`,
                '/budgets'
              );
            } else if (ratio >= 0.8) {
              await notificationService.createNotification(
                userId,
                'BUDGET_ALERT',
                'Budget Warning (80% Used)',
                `You have reached ${Math.round(ratio * 100)}% of your monthly budget for "${transaction.category}".`,
                '/budgets'
              );
            }
          }
        }
      }
    } catch (err: any) {
      console.error('[AIEventService] Error checking notifications:', err);
    }
  }

  private static async refreshAnalytics(userId: string) {}

  private static async recalculateHealthScore(userId: string) {}

  private static async updateForecast(userId: string) {}

  private static async updateCopilotContext(userId: string, event: string, data: any) {}
}

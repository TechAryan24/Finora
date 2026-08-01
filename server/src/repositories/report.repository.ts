import { prisma } from '../prisma/client';

export class ReportRepository {
  /** Fetch all non-archived account IDs for a user */
  async getUserAccountIds(userId: string): Promise<string[]> {
    const accounts = await prisma.account.findMany({
      where: { userId, isArchived: false },
      select: { id: true },
    });
    return accounts.map((a: any) => a.id);
  }

  /** Build the shared `where` clause for transaction queries */
  private buildWhere(
    userId: string,
    startDate: Date,
    endDate: Date,
    accountIds: string[],
    type?: 'INCOME' | 'EXPENSE'
  ) {
    const where: any = {
      account: { userId },
      date: { gte: startDate, lte: endDate },
      // Always exclude TRANSFERs from analytics (they're internal moves, not real P&L)
      type: type ? type : { in: ['INCOME', 'EXPENSE'] },
    };
    if (accountIds.length > 0) {
      where.accountId = { in: accountIds };
    }
    return where;
  }

  /** Aggregate income and expense totals grouped by type */
  async getSummaryGroups(
    userId: string,
    startDate: Date,
    endDate: Date,
    accountIds: string[]
  ) {
    return prisma.transaction.groupBy({
      by: ['type'],
      where: this.buildWhere(userId, startDate, endDate, accountIds),
      _sum: { amount: true },
      _count: { id: true },
      _avg: { amount: true },
    });
  }

  /** Get the single highest expense transaction */
  async getTopExpense(
    userId: string,
    startDate: Date,
    endDate: Date,
    accountIds: string[]
  ) {
    return prisma.transaction.findFirst({
      where: this.buildWhere(userId, startDate, endDate, accountIds, 'EXPENSE'),
      orderBy: { amount: 'desc' },
      select: { id: true, merchant: true, category: true, amount: true, date: true },
    });
  }

  /** All transactions (type + amount + date) for time-series grouping in the service layer */
  async getTimeSeriesRaw(
    userId: string,
    startDate: Date,
    endDate: Date,
    accountIds: string[]
  ) {
    return prisma.transaction.findMany({
      where: this.buildWhere(userId, startDate, endDate, accountIds),
      select: { type: true, amount: true, date: true },
      orderBy: { date: 'asc' },
    });
  }

  /** GROUP BY category with sum, count */
  async getCategoryBreakdown(
    userId: string,
    startDate: Date,
    endDate: Date,
    accountIds: string[],
    type: 'INCOME' | 'EXPENSE'
  ) {
    return prisma.transaction.groupBy({
      by: ['category'],
      where: this.buildWhere(userId, startDate, endDate, accountIds, type),
      _sum: { amount: true },
      _count: { id: true },
      orderBy: { _sum: { amount: 'desc' } },
    });
  }

  /** Top N transactions by amount */
  async getLargestTransactions(
    userId: string,
    startDate: Date,
    endDate: Date,
    accountIds: string[],
    limit = 10
  ) {
    return prisma.transaction.findMany({
      where: this.buildWhere(userId, startDate, endDate, accountIds),
      orderBy: { amount: 'desc' },
      take: limit,
      select: {
        id: true,
        merchant: true,
        description: true,
        category: true,
        amount: true,
        type: true,
        date: true,
        account: { select: { name: true, type: true } },
      },
    });
  }

  /** Per-day income + expense totals for heatmap */
  async getHeatmapRaw(
    userId: string,
    startDate: Date,
    endDate: Date,
    accountIds: string[]
  ) {
    return prisma.transaction.findMany({
      where: this.buildWhere(userId, startDate, endDate, accountIds),
      select: { type: true, amount: true, date: true },
      orderBy: { date: 'asc' },
    });
  }

  /** Expense transactions (category + amount + date) for stacked bar grouping */
  async getExpenseTransactionsForTrend(
    userId: string,
    startDate: Date,
    endDate: Date,
    accountIds: string[]
  ) {
    return prisma.transaction.findMany({
      where: this.buildWhere(userId, startDate, endDate, accountIds, 'EXPENSE'),
      select: { category: true, amount: true, date: true },
      orderBy: { date: 'asc' },
    });
  }

  /** All expense transactions over last 6 months for recurring detection */
  async getExpensesForRecurring(userId: string, accountIds: string[]) {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    return prisma.transaction.findMany({
      where: {
        account: { userId },
        type: 'EXPENSE',
        date: { gte: sixMonthsAgo },
        merchant: { not: null },
        ...(accountIds.length > 0 ? { accountId: { in: accountIds } } : {}),
      },
      select: { merchant: true, amount: true, date: true, category: true },
      orderBy: { date: 'asc' },
    });
  }
  /** Fetch raw transaction items for rule engine evaluation */
  async getTransactions(
    userId: string,
    startDate: Date,
    endDate: Date,
    accountIds: string[]
  ) {
    return prisma.transaction.findMany({
      where: this.buildWhere(userId, startDate, endDate, accountIds),
      select: {
        id: true,
        amount: true,
        type: true,
        category: true,
        date: true,
        merchant: true,
        description: true,
        accountId: true,
        account: { select: { name: true, type: true } },
      },
      orderBy: { date: 'desc' },
    });
  }

  /** Fetch active accounts for rule engine evaluation */
  async getUserAccounts(userId: string) {
    return prisma.account.findMany({
      where: { userId, isArchived: false },
      select: {
        id: true,
        name: true,
        type: true,
        openingBalance: true,
        currentBalance: true,
        currency: true,
        isArchived: true,
      },
    });
  }
}

export const reportRepository = new ReportRepository();

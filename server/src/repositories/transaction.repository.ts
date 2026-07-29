import { prisma } from '../prisma/client';
import { Prisma } from '@prisma/client';
import { CreateTransactionDTO, UpdateTransactionDTO, TransactionFilterQuery } from '../types/transaction.types';

export class TransactionRepository {
  /**
   * Find transactions with flexible multi-filter, search, and pagination
   */
  async findTransactionsFiltered(userId: string, query: TransactionFilterQuery) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.TransactionWhereInput = {
      account: {
        userId: userId,
      },
    };

    // Filter by specific account if requested
    if (query.accountId) {
      where.accountId = query.accountId;
    }

    // Filter by type
    if (query.type) {
      where.type = query.type;
    }

    // Filter by category
    if (query.category) {
      where.category = { equals: query.category, mode: 'insensitive' };
    }

    // Filter by status
    if (query.status) {
      where.status = query.status;
    }

    // Filter by date range
    if (query.startDate || query.endDate) {
      where.date = {};
      if (query.startDate) where.date.gte = new Date(query.startDate);
      if (query.endDate) {
        const endDateObj = new Date(query.endDate);
        endDateObj.setHours(23, 59, 59, 999);
        where.date.lte = endDateObj;
      }
    }

    // Filter by amount range
    if (query.minAmount !== undefined || query.maxAmount !== undefined) {
      where.amount = {};
      if (query.minAmount !== undefined) where.amount.gte = Number(query.minAmount);
      if (query.maxAmount !== undefined) where.amount.lte = Number(query.maxAmount);
    }

    // Search term across Merchant, Description, Category, Amount, Tags
    if (query.search && query.search.trim() !== '') {
      const searchTerm = query.search.trim();
      const numValue = Number(searchTerm);
      
      const searchConditions: Prisma.TransactionWhereInput[] = [
        { merchant: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
        { category: { contains: searchTerm, mode: 'insensitive' } },
        { tags: { has: searchTerm } }
      ];

      if (!isNaN(numValue) && searchTerm !== '') {
        searchConditions.push({ amount: { equals: numValue } });
      }

      where.OR = searchConditions;
    }

    const [total, transactions] = await Promise.all([
      prisma.transaction.count({ where }),
      prisma.transaction.findMany({
        where,
        orderBy: {
          [query.sortBy || 'date']: query.sortOrder || 'desc',
        },
        skip,
        take: limit,
        include: {
          account: {
            select: {
              id: true,
              name: true,
              type: true,
              currency: true,
            },
          },
        },
      }),
    ]);

    return {
      data: transactions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get filtered transactions for CSV export (no pagination limit)
   */
  async getFilteredTransactionsForExport(userId: string, query: TransactionFilterQuery) {
    const where: Prisma.TransactionWhereInput = {
      account: { userId },
    };

    if (query.accountId) where.accountId = query.accountId;
    if (query.type) where.type = query.type;
    if (query.category) where.category = { equals: query.category, mode: 'insensitive' };
    if (query.status) where.status = query.status;
    if (query.startDate || query.endDate) {
      where.date = {};
      if (query.startDate) where.date.gte = new Date(query.startDate);
      if (query.endDate) where.date.lte = new Date(query.endDate);
    }
    if (query.search && query.search.trim() !== '') {
      const searchTerm = query.search.trim();
      where.OR = [
        { merchant: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
        { category: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    return prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      include: {
        account: {
          select: { name: true, type: true },
        },
      },
    });
  }

  /**
   * Find transaction by ID ensuring user ownership
   */
  async findTransactionById(id: string, userId: string) {
    return prisma.transaction.findFirst({
      where: {
        id,
        account: { userId },
      },
      include: {
        account: true,
      },
    });
  }

  /**
   * Create transaction and adjust account balance in a single DB transaction
   */
  async createTransactionWithBalance(userId: string, data: CreateTransactionDTO) {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Verify account ownership
      const account = await tx.account.findFirst({
        where: { id: data.accountId, userId, isArchived: false },
      });

      if (!account) {
        throw new Error('Account not found or unauthorized');
      }

      // 2. Create transaction record
      const transaction = await tx.transaction.create({
        data: {
          accountId: data.accountId,
          amount: data.amount,
          type: data.type,
          category: data.category || 'General',
          merchant: data.merchant,
          description: data.description,
          date: new Date(data.date),
          paymentMethod: data.paymentMethod,
          tags: data.tags || [],
          receiptUrl: data.receiptUrl,
          notes: data.notes,
          status: data.status || 'COMPLETED',
        },
      });

      // 3. Balance adjustment calculation
      // Income increases balance (+), Expense decreases balance (-)
      const balanceChange = data.type === 'INCOME' ? data.amount : -data.amount;

      await tx.account.update({
        where: { id: data.accountId },
        data: {
          currentBalance: { increment: balanceChange },
        },
      });

      return transaction;
    });
  }

  /**
   * Update transaction with proper balance reversal & new balance delta application
   */
  async updateTransactionWithBalanceAdjustment(
    id: string,
    userId: string,
    data: UpdateTransactionDTO
  ) {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Fetch existing transaction & account
      const existing = await tx.transaction.findFirst({
        where: { id, account: { userId } },
        include: { account: true },
      });

      if (!existing) {
        throw new Error('Transaction not found or unauthorized');
      }

      const oldAccountId = existing.accountId;
      const oldAmount = existing.amount;
      const oldType = existing.type;

      const newAccountId = data.accountId || oldAccountId;
      const newAmount = data.amount !== undefined ? data.amount : oldAmount;
      const newType = data.type || oldType;

      // Reverse old balance effect on old account
      const oldBalanceReversal = oldType === 'INCOME' ? -oldAmount : oldAmount;

      if (oldAccountId === newAccountId) {
        // Same account: net balance change = old reversal + new effect
        const newBalanceEffect = newType === 'INCOME' ? newAmount : -newAmount;
        const netChange = oldBalanceReversal + newBalanceEffect;

        if (netChange !== 0) {
          await tx.account.update({
            where: { id: oldAccountId },
            data: { currentBalance: { increment: netChange } },
          });
        }
      } else {
        // Account changed: reverse on old account, apply new on target account
        await tx.account.update({
          where: { id: oldAccountId },
          data: { currentBalance: { increment: oldBalanceReversal } },
        });

        const newBalanceEffect = newType === 'INCOME' ? newAmount : -newAmount;
        await tx.account.update({
          where: { id: newAccountId },
          data: { currentBalance: { increment: newBalanceEffect } },
        });
      }

      // Update transaction fields
      const updated = await tx.transaction.update({
        where: { id },
        data: {
          accountId: newAccountId,
          amount: newAmount,
          type: newType,
          category: data.category !== undefined ? data.category : existing.category,
          merchant: data.merchant !== undefined ? data.merchant : existing.merchant,
          description: data.description !== undefined ? data.description : existing.description,
          date: data.date ? new Date(data.date) : existing.date,
          paymentMethod: data.paymentMethod !== undefined ? data.paymentMethod : existing.paymentMethod,
          tags: data.tags !== undefined ? data.tags : existing.tags,
          receiptUrl: data.receiptUrl !== undefined ? data.receiptUrl : existing.receiptUrl,
          notes: data.notes !== undefined ? data.notes : existing.notes,
          status: data.status !== undefined ? data.status : existing.status,
        },
      });

      return updated;
    });
  }

  /**
   * Delete transaction and restore account balance
   */
  async deleteTransactionWithBalanceAdjustment(id: string, userId: string) {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const existing = await tx.transaction.findFirst({
        where: { id, account: { userId } },
      });

      if (!existing) {
        throw new Error('Transaction not found or unauthorized');
      }

      // Restore account balance: Reverse transaction effect
      const balanceRestoration = existing.type === 'INCOME' ? -existing.amount : existing.amount;

      await tx.account.update({
        where: { id: existing.accountId },
        data: { currentBalance: { increment: balanceRestoration } },
      });

      // If it's a linked transfer transaction, restore linked account balance & delete linked transaction
      if (existing.linkedTransactionId) {
        const linked = await tx.transaction.findUnique({
          where: { id: existing.linkedTransactionId },
        });
        if (linked) {
          const linkedRestoration = linked.type === 'INCOME' ? -linked.amount : linked.amount;
          await tx.account.update({
            where: { id: linked.accountId },
            data: { currentBalance: { increment: linkedRestoration } },
          });
          await tx.transaction.delete({ where: { id: linked.id } });
        }
      }

      // Delete original transaction
      await tx.transaction.delete({ where: { id } });

      return { success: true, message: 'Transaction deleted and account balance restored' };
    });
  }

  /**
   * Bulk delete transactions and restore balances
   */
  async bulkDeleteTransactions(ids: string[], userId: string) {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const transactions = await tx.transaction.findMany({
        where: {
          id: { in: ids },
          account: { userId },
        },
      });

      for (const t of transactions) {
        const restoration = t.type === 'INCOME' ? -t.amount : t.amount;
        await tx.account.update({
          where: { id: t.accountId },
          data: { currentBalance: { increment: restoration } },
        });
      }

      const result = await tx.transaction.deleteMany({
        where: {
          id: { in: ids },
          account: { userId },
        },
      });

      return result.count;
    });
  }
}

export const transactionRepository = new TransactionRepository();

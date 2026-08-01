import { transactionRepository } from '../repositories/transaction.repository';
import { accountRepository } from '../repositories/account.repository';
import { CreateTransactionDTO, UpdateTransactionDTO, TransferDTO, TransactionFilterQuery } from '../types/transaction.types';
import { AIEventService } from './aiEvent.service';

export class TransactionService {
  /**
   * Create a new transaction (Expense, Income)
   */
  async createTransaction(userId: string, data: CreateTransactionDTO) {
    if (data.amount <= 0) {
      throw new Error('Transaction amount must be greater than 0');
    }

    // Verify account exists & belongs to user
    const account = await accountRepository.findAccountById(data.accountId, userId);
    if (!account) {
      throw new Error('Account not found or unauthorized');
    }

    // Execute atomic creation & balance adjustment
    const transaction = await transactionRepository.createTransactionWithBalance(userId, data);

    // Emit AI & System events asynchronously
    AIEventService.emitTransactionCreated(userId, transaction);

    return transaction;
  }

  /**
   * Execute transfer between two accounts
   */
  async transfer(userId: string, data: TransferDTO) {
    if (data.fromAccountId === data.toAccountId) {
      throw new Error('Cannot transfer to the same account');
    }

    if (data.amount <= 0) {
      throw new Error('Transfer amount must be greater than 0');
    }

    // Verify source account ownership & balance
    const sourceAccount = await accountRepository.findAccountById(data.fromAccountId, userId);
    if (!sourceAccount) {
      throw new Error('Source account not found or unauthorized');
    }

    if (sourceAccount.currentBalance < data.amount) {
      throw new Error('Insufficient balance in source account');
    }

    // Verify target account ownership
    const destAccount = await accountRepository.findAccountById(data.toAccountId, userId);
    if (!destAccount) {
      throw new Error('Destination account not found or unauthorized');
    }

    // Execute atomic two-sided transfer transaction
    const result = await accountRepository.executeTransfer(
      userId,
      data.fromAccountId,
      data.toAccountId,
      data.amount,
      data.description,
      new Date(data.date)
    );

    // Emit events
    AIEventService.emitTransactionCreated(userId, result);

    return result;
  }

  /**
   * Update an existing transaction safely reversing & re-applying balance delta
   */
  async updateTransaction(userId: string, id: string, data: UpdateTransactionDTO) {
    if (data.amount !== undefined && data.amount <= 0) {
      throw new Error('Transaction amount must be greater than 0');
    }

    const updated = await transactionRepository.updateTransactionWithBalanceAdjustment(id, userId, data);

    // Emit AI & System events
    AIEventService.emitTransactionUpdated(userId, updated);

    return updated;
  }

  /**
   * Delete transaction and restore account balance
   */
  async deleteTransaction(userId: string, id: string) {
    const result = await transactionRepository.deleteTransactionWithBalanceAdjustment(id, userId);

    // Emit AI & System events
    AIEventService.emitTransactionDeleted(userId, id);

    return result;
  }

  /**
   * Bulk delete transactions
   */
  async bulkDeleteTransactions(userId: string, ids: string[]) {
    if (!ids || ids.length === 0) {
      throw new Error('No transaction IDs provided for bulk deletion');
    }

    const count = await transactionRepository.bulkDeleteTransactions(ids, userId);

    // Emit event
    AIEventService.emitTransactionDeleted(userId, 'bulk');

    return { success: true, count, message: `${count} transactions deleted and balances updated` };
  }

  /**
   * Get transactions with filtering, search, and pagination
   */
  async getTransactions(userId: string, query: TransactionFilterQuery) {
    return transactionRepository.findTransactionsFiltered(userId, query);
  }

  /**
   * Get transactions for a specific account
   */
  async getAccountTransactions(accountId: string, userId: string, query: TransactionFilterQuery) {
    // Force accountId filter
    return transactionRepository.findTransactionsFiltered(userId, { ...query, accountId });
  }

  /**
   * Get single transaction by ID
   */
  async getTransactionById(id: string, userId: string) {
    const transaction = await transactionRepository.findTransactionById(id, userId);
    if (!transaction) {
      throw new Error('Transaction not found or unauthorized');
    }
    return transaction;
  }

  /**
   * Export filtered transactions to CSV format string
   */
  async exportCSV(userId: string, query: TransactionFilterQuery): Promise<string> {
    const transactions = await transactionRepository.getFilteredTransactionsForExport(userId, query);

    const headers = ['ID', 'Date', 'Merchant', 'Description', 'Category', 'Account', 'Type', 'Status', 'Amount', 'Payment Method', 'Tags'];
    
    const rows = transactions.map((t: any) => [
      t.id,
      new Date(t.date).toISOString().split('T')[0],
      `"${(t.merchant || '').replace(/"/g, '""')}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      `"${(t.category || '').replace(/"/g, '""')}"`,
      `"${((t as any).account?.name || '').replace(/"/g, '""')}"`,
      t.type,
      t.status,
      t.amount.toFixed(2),
      `"${(t.paymentMethod || '').replace(/"/g, '""')}"`,
      `"${(t.tags || []).join(';')}"`,
    ]);

    return [headers.join(','), ...rows.map((r: any) => r.join(','))].join('\n');
  }
}

export const transactionService = new TransactionService();

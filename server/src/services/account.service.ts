import { accountRepository } from '../repositories/account.repository';
import { CreateAccountDTO, UpdateAccountDTO, TransferDTO, AccountSummaryDTO } from '../types/account.types';

export class AccountService {
  async createAccount(userId: string, data: CreateAccountDTO) {
    // 1. Check if it's the first account
    const activeAccountsCount = await accountRepository.countActiveAccountsByUserId(userId);
    const isDefault = activeAccountsCount === 0;

    // 2. Create the account (DB constraints will handle unique name errors)
    try {
      return await accountRepository.createAccount(userId, data, isDefault);
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new Error('Account name already exists for this user');
      }
      throw error;
    }
  }

  async getAccounts(userId: string) {
    return await accountRepository.findAccountsByUserId(userId);
  }

  async getAccountById(userId: string, accountId: string) {
    const account = await accountRepository.findAccountByIdWithDetails(accountId, userId);
    
    if (!account) {
      throw new Error('Account not found or unauthorized');
    }

    // Example AI/Dashboard metrics computation
    // Here we can calculate totalIncome and totalExpenses from the transactions
    const transactions = (account as any).transactions || [];
    
    const totalIncome = transactions
      .filter((t: any) => t.type === 'INCOME' || (t.type === 'TRANSFER' && t.amount > 0 && t.accountId === account.id && t.linkedTransactionId))
      .reduce((sum: number, t: any) => sum + t.amount, 0);

    const totalExpenses = transactions
      .filter((t: any) => t.type === 'EXPENSE' || (t.type === 'TRANSFER' && t.amount > 0 && t.accountId === account.id && !t.linkedTransactionId)) // Simplistic matching
      .reduce((sum: number, t: any) => sum + t.amount, 0);

    return {
      ...account,
      metrics: {
        totalIncome,
        totalExpenses,
        monthlyCashFlow: totalIncome - totalExpenses,
      }
    };
  }

  async updateAccount(userId: string, accountId: string, data: UpdateAccountDTO) {
    // Verify existence & ownership
    const account = await accountRepository.findAccountById(accountId, userId);
    if (!account) {
      throw new Error('Account not found or unauthorized');
    }

    try {
      return await accountRepository.updateAccountWithOwnership(accountId, userId, data);
    } catch (error: any) {
       if (error.code === 'P2002') {
        throw new Error('Account name already exists for this user');
      }
      throw error;
    }
  }

  async deleteAccount(userId: string, accountId: string) {
    const account = await accountRepository.findAccountByIdWithDetails(accountId, userId);
    
    if (!account) {
      throw new Error('Account not found or unauthorized');
    }
    
    const transactionsCount = (account as any).transactions ? (account as any).transactions.length : 0;

    if (transactionsCount > 0) {
      // Archive instead of delete
      const archived = await accountRepository.archiveAccount(accountId, userId);
      return { success: archived, archived: true, message: 'Account archived because it has transactions' };
    }

    // If zero transactions exist, standard archiving still applies per rules to keep history clean, 
    // or we could do hard delete. Rule says "Never permanently delete if transactions exist. Instead Archive."
    // Let's archive always to be safe and consistent.
    const archived = await accountRepository.archiveAccount(accountId, userId);
    return { success: archived, archived: true, message: 'Account archived' };
  }

  async setDefaultAccount(userId: string, accountId: string) {
    const account = await accountRepository.findAccountById(accountId, userId);
    if (!account) {
      throw new Error('Account not found or unauthorized');
    }
    
    await accountRepository.setDefaultAccount(accountId, userId);
    return { success: true, message: 'Default account updated' };
  }

  async transfer(userId: string, data: TransferDTO) {
    if (data.fromAccountId === data.toAccountId) {
      throw new Error('Cannot transfer to the same account');
    }

    // Verify source account
    const sourceAccount = await accountRepository.findAccountById(data.fromAccountId, userId);
    if (!sourceAccount) {
      throw new Error('Source account not found');
    }

    // Verify destination account
    const destAccount = await accountRepository.findAccountById(data.toAccountId, userId);
    if (!destAccount) {
      throw new Error('Destination account not found');
    }

    // Verify sufficient balance
    if (sourceAccount.currentBalance < data.amount) {
      throw new Error('Insufficient balance in source account');
    }

    // Execute transfer
    const result = await accountRepository.executeTransfer(
      userId,
      data.fromAccountId,
      data.toAccountId,
      data.amount,
      data.description,
      new Date(data.date)
    );

    return result;
  }

  async getAccountSummary(userId: string): Promise<AccountSummaryDTO> {
    const accounts = await accountRepository.findAccountsByUserId(userId);
    
    let totalBalance = 0;
    let checking = 0;
    let savings = 0;
    let creditCardDebt = 0;
    let wallet = 0;
    
    accounts.forEach((account: any) => {
      totalBalance += account.currentBalance;
      
      switch (account.type) {
        case 'CHECKING':
          checking += account.currentBalance;
          break;
        case 'SAVINGS':
          savings += account.currentBalance;
          break;
        case 'CREDIT_CARD':
          // Credit card usually represents debt, but in currentBalance it might be negative or positive depending on convention.
          // Assuming negative balance is debt, or positive is debt. Let's add it to creditCardDebt.
          creditCardDebt += account.currentBalance;
          break;
        case 'WALLET':
          wallet += account.currentBalance;
          break;
      }
    });

    return {
      totalBalance,
      checking,
      savings,
      creditCardDebt,
      wallet,
      activeAccounts: accounts.length,
    };
  }
}

export const accountService = new AccountService();

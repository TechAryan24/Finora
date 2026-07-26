import { prisma } from '../prisma/client';
import { Prisma } from '@prisma/client';
import { CreateAccountDTO, UpdateAccountDTO } from '../types/account.types';

export class AccountRepository {
  async createAccount(userId: string, data: CreateAccountDTO, isDefault: boolean) {
    return prisma.account.create({
      data: {
        userId,
        name: data.name,
        type: data.type,
        institution: data.institution,
        accountNumber: data.accountNumber,
        currency: data.currency,
        openingBalance: data.openingBalance,
        currentBalance: data.openingBalance, // Initial balance is the opening balance
        color: data.color,
        icon: data.icon,
        isDefault,
      },
    });
  }

  async findAccountsByUserId(userId: string) {
    return prisma.account.findMany({
      where: { userId, isArchived: false },
      include: {
        _count: {
          select: { transactions: true }
        }
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAccountById(id: string, userId: string) {
    return prisma.account.findFirst({
      where: { id, userId, isArchived: false },
    });
  }

  async findAccountByIdWithDetails(id: string, userId: string) {
    // We would ideally fetch recent transactions and aggregates here, but for now we get the account.
    // The service layer can combine this with transaction data.
    return prisma.account.findFirst({
      where: { id, userId, isArchived: false },
      include: {
        transactions: {
          orderBy: { date: 'desc' },
          take: 10,
        }
      }
    });
  }

  async countActiveAccountsByUserId(userId: string) {
    return prisma.account.count({
      where: { userId, isArchived: false },
    });
  }

  async updateAccount(id: string, userId: string, data: UpdateAccountDTO) {
    return prisma.account.update({
      where: { id_userId: undefined, id }, // Prisma needs unique identifier. We filter by id, but verify ownership in service.
      // Wait, standard way is to just use where { id } and verify ownership beforehand, or use updateMany.
      // Let's use update with where { id } since we assume the service layer validated ownership via findAccountById.
      data: {
        name: data.name,
        institution: data.institution,
        color: data.color,
        icon: data.icon,
      },
    });
  }
  
  async updateAccountWithOwnership(id: string, userId: string, data: UpdateAccountDTO) {
    // Prisma `update` doesn't support non-unique compound where unless defined. 
    // Best practice is to use updateMany to safely enforce userId, and return the count, then fetch it.
    const result = await prisma.account.updateMany({
      where: { id, userId, isArchived: false },
      data: {
        name: data.name,
        institution: data.institution,
        color: data.color,
        icon: data.icon,
      }
    });
    
    if (result.count === 0) return null;
    
    return this.findAccountById(id, userId);
  }

  async archiveAccount(id: string, userId: string) {
    const result = await prisma.account.updateMany({
      where: { id, userId },
      data: { isArchived: true },
    });
    
    return result.count > 0;
  }

  async unsetDefaultAccount(userId: string) {
    return prisma.account.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
  }

  async setDefaultAccount(id: string, userId: string) {
    // Must be done in a transaction
    return prisma.$transaction([
      prisma.account.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      }),
      prisma.account.updateMany({
        where: { id, userId, isArchived: false },
        data: { isDefault: true },
      })
    ]);
  }

  async executeTransfer(
    userId: string, 
    fromAccountId: string, 
    toAccountId: string, 
    amount: number, 
    description: string | undefined, 
    date: Date
  ) {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Decrement source
      const source = await tx.account.updateMany({
        where: { id: fromAccountId, userId, isArchived: false },
        data: { currentBalance: { decrement: amount } }
      });

      if (source.count === 0) throw new Error('Source account not found or unauthorized');

      // 2. Increment destination
      const destination = await tx.account.updateMany({
        where: { id: toAccountId, userId, isArchived: false },
        data: { currentBalance: { increment: amount } }
      });

      if (destination.count === 0) throw new Error('Destination account not found or unauthorized');

      // 3. Create transactions
      const transferId = require('crypto').randomUUID();

      const expense = await tx.transaction.create({
        data: {
          accountId: fromAccountId,
          amount: amount, // Positive amount, standard is up to the app if expense is positive or negative, let's keep it positive and use type EXPENSE
          type: 'EXPENSE', // Type is TRANSFER, actually let's use TRANSFER
          description: description || 'Transfer to another account',
          date: date,
          transferId: transferId,
        }
      });

      const income = await tx.transaction.create({
        data: {
          accountId: toAccountId,
          amount: amount,
          type: 'INCOME', // Or TRANSFER
          description: description || 'Transfer from another account',
          date: date,
          transferId: transferId,
          linkedTransactionId: expense.id,
        }
      });

      // Update the first transaction with the linked ID
      await tx.transaction.update({
        where: { id: expense.id },
        data: { linkedTransactionId: income.id }
      });
      
      // Update the types to TRANSFER to match the requirement of transfer. 
      // Actually, standard financial apps use EXPENSE for source and INCOME for destination, or just TRANSFER for both.
      // Let's use TRANSFER for both, and the balance update takes care of the real money movement.
      await tx.transaction.updateMany({
        where: { transferId },
        data: { type: 'TRANSFER' }
      });

      return { success: true, transferId };
    });
  }
}

export const accountRepository = new AccountRepository();

import { AccountType, TransactionType } from '@prisma/client';

export interface CreateAccountDTO {
  name: string;
  type: AccountType;
  institution?: string;
  accountNumber?: string;
  currency: string;
  openingBalance: number;
  color?: string;
  icon?: string;
}

export interface UpdateAccountDTO {
  name?: string;
  institution?: string;
  color?: string;
  icon?: string;
}

export interface TransferDTO {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  description?: string;
  date: string | Date;
}

export interface AccountSummaryDTO {
  totalBalance: number;
  checking: number;
  savings: number;
  creditCardDebt: number;
  wallet: number;
  activeAccounts: number;
}

export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER';

export interface CreateTransactionDTO {
  accountId: string;
  amount: number;
  type: TransactionType;
  category?: string;
  merchant?: string;
  description?: string;
  date: string | Date;
  paymentMethod?: string;
  tags?: string[];
  receiptUrl?: string;
  notes?: string;
  status?: string;
}

export interface UpdateTransactionDTO {
  accountId?: string;
  amount?: number;
  type?: TransactionType;
  category?: string;
  merchant?: string;
  description?: string;
  date?: string | Date;
  paymentMethod?: string;
  tags?: string[];
  receiptUrl?: string;
  notes?: string;
  status?: string;
}

export interface TransferDTO {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  description?: string;
  date: string | Date;
  category?: string;
}

export interface TransactionFilterQuery {
  page?: number;
  limit?: number;
  search?: string;
  accountId?: string;
  type?: TransactionType;
  category?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface BulkDeleteDTO {
  ids: string[];
}

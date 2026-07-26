import { z } from 'zod';

export const createTransactionSchema = z.object({
  accountId: z.string().uuid({ message: 'Invalid account ID' }),
  amount: z.number().positive({ message: 'Amount must be greater than 0' }),
  type: z.enum(['INCOME', 'EXPENSE', 'TRANSFER']),
  category: z.string().optional().default('General'),
  merchant: z.string().optional(),
  description: z.string().optional(),
  date: z.string().or(z.date()).transform((val) => new Date(val)),
  paymentMethod: z.string().optional(),
  tags: z.array(z.string()).optional().default([]),
  receiptUrl: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(['COMPLETED', 'PENDING', 'RECONCILED', 'ARCHIVED']).optional().default('COMPLETED'),
});

export const updateTransactionSchema = z.object({
  accountId: z.string().uuid().optional(),
  amount: z.number().positive().optional(),
  type: z.enum(['INCOME', 'EXPENSE', 'TRANSFER']).optional(),
  category: z.string().optional(),
  merchant: z.string().optional(),
  description: z.string().optional(),
  date: z.string().or(z.date()).transform((val) => new Date(val)).optional(),
  paymentMethod: z.string().optional(),
  tags: z.array(z.string()).optional(),
  receiptUrl: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(['COMPLETED', 'PENDING', 'RECONCILED', 'ARCHIVED']).optional(),
});

export const transferSchema = z.object({
  fromAccountId: z.string().uuid({ message: 'Invalid source account ID' }),
  toAccountId: z.string().uuid({ message: 'Invalid destination account ID' }),
  amount: z.number().positive({ message: 'Transfer amount must be greater than 0' }),
  description: z.string().optional(),
  date: z.string().or(z.date()).transform((val) => new Date(val)).default(() => new Date()),
  category: z.string().optional().default('Transfer'),
});

export const bulkDeleteSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, { message: 'At least one transaction ID is required' }),
});

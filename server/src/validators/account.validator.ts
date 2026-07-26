import { z } from 'zod';
import { AccountType } from '@prisma/client';

export const createAccountSchema = z.object({
  name: z.string().min(1, 'Account name is required').max(100),
  type: z.nativeEnum(AccountType),
  institution: z.string().max(100).optional(),
  accountNumber: z.string().max(50).optional(),
  currency: z.string().length(3, 'Currency must be a 3-letter ISO code').default('USD'),
  openingBalance: z.number().min(0, 'Opening balance cannot be negative'),
  color: z.string().max(20).optional(),
  icon: z.string().max(50).optional(),
});

export const updateAccountSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  institution: z.string().max(100).optional(),
  color: z.string().max(20).optional(),
  icon: z.string().max(50).optional(),
});

export const transferSchema = z.object({
  fromAccountId: z.string().uuid('Invalid source account ID'),
  toAccountId: z.string().uuid('Invalid destination account ID'),
  amount: z.number().positive('Transfer amount must be greater than zero'),
  description: z.string().max(255).optional(),
  date: z.string().datetime({ message: 'Invalid date format' }).or(z.date()),
}).refine((data: any) => data.fromAccountId !== data.toAccountId, {
  message: 'Source and destination accounts must be different',
  path: ['toAccountId'],
});

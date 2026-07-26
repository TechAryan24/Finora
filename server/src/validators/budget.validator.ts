import { z } from 'zod';

export const createMonthlyBudgetSchema = z.object({
  name: z.string().optional(),
  totalAmount: z.number().nonnegative({ message: 'Budget total amount must be non-negative' }),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2000).max(2100),
  notes: z.string().optional(),
  accountIds: z.array(z.string()).optional(),
  categories: z.array(
    z.object({
      category: z.string().min(1),
      limit: z.number().positive({ message: 'Category limit must be greater than 0' }),
    })
  ).optional(),
});

export const updateMonthlyBudgetSchema = z.object({
  name: z.string().optional(),
  totalAmount: z.number().nonnegative({ message: 'Budget total amount must be non-negative' }).optional(),
  notes: z.string().optional(),
  accountIds: z.array(z.string()).optional(),
});

export const upsertCategoryBudgetSchema = z.object({
  category: z.string().min(1, { message: 'Category is required' }),
  limit: z.number().positive({ message: 'Budget limit must be greater than 0' }),
  monthStr: z.string().optional(), // e.g. "July 2026"
  month: z.number().int().min(1).max(12).optional(),
  year: z.number().int().min(2000).max(2100).optional(),
  accountIds: z.array(z.string()).optional(),
});

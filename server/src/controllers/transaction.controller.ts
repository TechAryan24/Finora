import { Request, Response } from 'express';
import { transactionService } from '../services/transaction.service';
import { createTransactionSchema, updateTransactionSchema, transferSchema, bulkDeleteSchema } from '../validators/transaction.validator';
import { geminiService } from '../services/gemini.service';
import { ZodError } from 'zod';

export class TransactionController {
  /**
   * POST /transactions
   * Create a new transaction
   */
  async createTransaction(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const validatedData = createTransactionSchema.parse(req.body);
      const transaction = await transactionService.createTransaction(userId, validatedData);

      return res.status(201).json({
        success: true,
        message: 'Transaction created successfully',
        data: transaction,
      });
    } catch (error: any) {
      if (error instanceof ZodError) {
        return res.status(400).json({ success: false, message: 'Validation error', errors: (error as any).errors });
      }
      if (error.message.includes('not found') || error.message.includes('must be greater')) {
        return res.status(400).json({ success: false, message: error.message });
      }
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * GET /transactions
   * Search & filter transactions with pagination
   */
  async getTransactions(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const result = await transactionService.getTransactions(userId, req.query as any);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * GET /accounts/:accountId/transactions
   * Get transactions specifically owned by an account
   */
  async getAccountTransactions(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { accountId } = req.params;
      const result = await transactionService.getAccountTransactions(accountId as string, userId, req.query as any);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * GET /transactions/:id
   * Get single transaction details
   */
  async getTransactionById(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const id = req.params.id as string;
      const transaction = await transactionService.getTransactionById(id, userId);

      return res.status(200).json({
        success: true,
        data: transaction,
      });
    } catch (error: any) {
      if (error.message.includes('not found')) {
        return res.status(404).json({ success: false, message: error.message });
      }
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * PATCH /transactions/:id
   * Update transaction with automatic balance adjustment
   */
  async updateTransaction(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const id = req.params.id as string;
      const validatedData = updateTransactionSchema.parse(req.body);
      const updated = await transactionService.updateTransaction(userId, id, validatedData);

      return res.status(200).json({
        success: true,
        message: 'Transaction updated successfully',
        data: updated,
      });
    } catch (error: any) {
      if (error instanceof ZodError) {
        return res.status(400).json({ success: false, message: 'Validation error', errors: (error as any).errors });
      }
      if (error.message.includes('not found')) {
        return res.status(404).json({ success: false, message: error.message });
      }
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * DELETE /transactions/:id
   * Delete transaction and restore balance
   */
  async deleteTransaction(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const id = req.params.id as string;
      const result = await transactionService.deleteTransaction(userId, id);

      return res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error: any) {
      if (error.message.includes('not found')) {
        return res.status(404).json({ success: false, message: error.message });
      }
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * POST /transactions/transfer
   * Two-sided transfer flow
   */
  async transfer(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const validatedData = transferSchema.parse(req.body);
      const result = await transactionService.transfer(userId, validatedData);

      return res.status(201).json({
        success: true,
        message: 'Transfer completed successfully',
        data: result,
      });
    } catch (error: any) {
      if (error instanceof ZodError) {
        return res.status(400).json({ success: false, message: 'Validation error', errors: (error as any).errors });
      }
      if (error.message.includes('not found') || error.message.includes('Insufficient') || error.message.includes('same account')) {
        return res.status(400).json({ success: false, message: error.message });
      }
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * DELETE /transactions/bulk
   * Bulk deletion of selected transactions
   */
  async bulkDelete(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { ids } = bulkDeleteSchema.parse(req.body);
      const result = await transactionService.bulkDeleteTransactions(userId, ids);

      return res.status(200).json({
        success: true,
        message: result.message,
        count: result.count,
      });
    } catch (error: any) {
      if (error instanceof ZodError) {
        return res.status(400).json({ success: false, message: 'Validation error', errors: (error as any).errors });
      }
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * GET /transactions/export/csv
   * Export transactions matching current search & filters as a CSV file
   */
  async exportCSV(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const csvContent = await transactionService.exportCSV(userId, req.query as any);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=finora_transactions_${Date.now()}.csv`);
      return res.status(200).send(csvContent);
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * POST /transactions/parse-voice
   * Parse natural speech input using Gemini AI into structured transaction fields
   */
  async parseVoice(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { text } = req.body;
      if (!text || typeof text !== 'string' || !text.trim()) {
        return res.status(400).json({ success: false, message: 'Voice text input is required' });
      }

      const prompt = `
You are Finora's AI Voice Expense Parser.
Extract transaction details from the following natural speech audio text.
User spoken input: "${text}"

Return ONLY a valid JSON object matching the following structure:
{
  "amount": number, // numeric amount, default 0 if missing
  "merchant": string, // merchant or payee name if mentioned, else ""
  "category": string, // one of: "Food & Dining", "Groceries", "Housing & Rent", "Utilities", "Transportation", "Entertainment", "Shopping", "Health & Medical", "Salary & Income", "Investments", "General"
  "type": "EXPENSE" | "INCOME" | "TRANSFER", // default "EXPENSE"
  "description": string, // short description summarizing transaction
  "paymentMethod": string // e.g. "UPI", "Credit Card", "Debit Card", "Cash", "Net Banking"
}
`;

      let parsed: any = null;
      try {
        const rawResponse = await geminiService.generateText(prompt, 'VoiceExpenseParser');
        parsed = geminiService.extractJSON(rawResponse);
      } catch (geminiErr: any) {
        console.warn('[TransactionController] Gemini voice parse fallback:', geminiErr.message);
      }

      if (!parsed || typeof parsed !== 'object') {
        // Fallback regex extraction if Gemini is unavailable
        const amountMatch = text.match(/(?:spent|paid|cost|for|\$|₹|rs\.?)\s*(\d+(?:\.\d+)?)/i) || text.match(/(\d+(?:\.\d+)?)/);
        const extractedAmount = amountMatch ? parseFloat(amountMatch[1]) : 0;
        parsed = {
          amount: extractedAmount,
          merchant: '',
          category: 'General',
          type: 'EXPENSE',
          description: text.trim(),
          paymentMethod: 'UPI'
        };
      }

      return res.status(200).json({
        success: true,
        data: {
          rawPrompt: text,
          amount: parsed.amount || 0,
          merchant: parsed.merchant || '',
          category: parsed.category || 'General',
          type: parsed.type || 'EXPENSE',
          description: parsed.description || text.trim(),
          paymentMethod: parsed.paymentMethod || 'UPI'
        }
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }
}

export const transactionController = new TransactionController();


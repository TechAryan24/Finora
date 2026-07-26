import { Request, Response } from 'express';
import { accountService } from '../services/account.service';
import { createAccountSchema, updateAccountSchema, transferSchema } from '../validators/account.validator';
import { ZodError } from 'zod';

export class AccountController {
  
  async createAccount(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      // Validate request body
      const validatedData = createAccountSchema.parse(req.body);

      const account = await accountService.createAccount(userId, validatedData);
      
      return res.status(201).json({
        success: true,
        message: 'Account created successfully',
        data: account,
      });
    } catch (error: any) {
      if (error instanceof ZodError) {
        return res.status(400).json({ success: false, message: 'Validation error', errors: (error as any).errors });
      }
      if (error.message?.includes('already exists')) {
        return res.status(409).json({ success: false, message: error.message });
      }
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  async getAccounts(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const accounts = await accountService.getAccounts(userId);
      
      return res.status(200).json({
        success: true,
        data: accounts,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  async getAccountById(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const id = req.params.id as string;
      const account = await accountService.getAccountById(userId, id);
      
      return res.status(200).json({
        success: true,
        data: account,
      });
    } catch (error: any) {
      if (error.message.includes('not found')) {
        return res.status(404).json({ success: false, message: error.message });
      }
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  async updateAccount(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const id = req.params.id as string;
      const validatedData = updateAccountSchema.parse(req.body);

      const updatedAccount = await accountService.updateAccount(userId, id, validatedData);
      
      return res.status(200).json({
        success: true,
        message: 'Account updated successfully',
        data: updatedAccount,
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

  async deleteAccount(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const id = req.params.id as string;
      
      const result = await accountService.deleteAccount(userId, id);
      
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

  async setDefaultAccount(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const id = req.params.id as string;
      
      const result = await accountService.setDefaultAccount(userId, id);
      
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

  async transfer(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const validatedData = transferSchema.parse(req.body);

      const result = await accountService.transfer(userId, validatedData);
      
      return res.status(200).json({
        success: true,
        message: 'Transfer successful',
        data: result,
      });
    } catch (error: any) {
      if (error instanceof ZodError) {
        return res.status(400).json({ success: false, message: 'Validation error', errors: (error as any).errors });
      }
      if (error.message.includes('not found') || error.message.includes('Insufficient balance') || error.message.includes('Cannot transfer')) {
        return res.status(400).json({ success: false, message: error.message });
      }
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  async getAccountSummary(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const summary = await accountService.getAccountSummary(userId);
      
      return res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }
}

export const accountController = new AccountController();

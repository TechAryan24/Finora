import { Request, Response } from 'express';
import { budgetService } from '../services/budget.service';
import { upsertCategoryBudgetSchema } from '../validators/budget.validator';
import { ZodError } from 'zod';

export class BudgetController {
  /**
   * GET /budgets
   * Get all category budget items for specified month with transaction-derived spending
   */
  async getBudgets(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const month = (req.query.month as string) || undefined;
      const accountId = (req.query.accountId as string) || undefined;
      const budgets = await budgetService.getBudgets(userId, month, accountId);

      return res.status(200).json({
        success: true,
        data: budgets,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * GET /budgets/overview
   * Get total monthly budget overview hero metrics
   */
  async getMonthlyOverview(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const month = (req.query.month as string) || undefined;
      const accountId = (req.query.accountId as string) || undefined;
      const overview = await budgetService.getMonthlyOverview(userId, month, accountId);

      return res.status(200).json({
        success: true,
        data: overview,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * GET /budgets/alerts
   * Get budget threshold alert cards
   */
  async getAlerts(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const month = (req.query.month as string) || undefined;
      const accountId = (req.query.accountId as string) || undefined;
      const alerts = await budgetService.getBudgetAlerts(userId, month, accountId);

      return res.status(200).json({
        success: true,
        data: alerts,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * GET /budgets/activity
   * Get recent transactions affecting budgets
   */
  async getActivity(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const month = (req.query.month as string) || undefined;
      const accountId = (req.query.accountId as string) || undefined;
      const activity = await budgetService.getRecentBudgetTransactions(userId, month, accountId);

      return res.status(200).json({
        success: true,
        data: activity,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * GET /budgets/insights
   * Get AI budget insights
   */
  async getInsights(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const month = (req.query.month as string) || undefined;
      const accountId = (req.query.accountId as string) || undefined;
      const insights = await budgetService.getBudgetInsights(userId, month, accountId);

      return res.status(200).json({
        success: true,
        data: insights,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * GET /budgets/bundle
   * Get unified budget dataset (summary, categories, statusBuckets, recentActivity) in one call
   */
  async getUnifiedBundle(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const month = (req.query.month as string) || undefined;
      const accountId = (req.query.accountId as string) || undefined;
      const data = await budgetService.getUnifiedBudgetData(userId, month, accountId);

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * POST /budgets
   * Create or update category limit within monthly budget
   */
  async createBudget(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const body = req.body;
      const payload = {
        category: body.category,
        limit: body.limit,
        monthStr: body.month,
        accountIds: body.accountIds,
      };

      const validatedData = upsertCategoryBudgetSchema.parse(payload);
      const budgets = await budgetService.upsertCategoryBudget(userId, validatedData);

      return res.status(201).json({
        success: true,
        message: 'Budget created successfully',
        data: budgets,
      });
    } catch (error: any) {
      if (error instanceof ZodError) {
        return res.status(400).json({ success: false, message: 'Validation error', errors: (error as any).errors });
      }
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * PATCH /budgets/:id
   * Update category budget limit
   */
  async updateBudget(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const id = req.params.id as string;
      const { limit, notes, accountIds, category, month } = req.body;

      if (!limit || typeof limit !== 'number' || limit <= 0) {
        return res.status(400).json({ success: false, message: 'Valid positive limit is required' });
      }

      await budgetService.updateCategoryBudget(userId, id, limit, { notes, category, monthStr: month });

      return res.status(200).json({
        success: true,
        message: 'Budget updated successfully',
      });
    } catch (error: any) {
      if (error.message.includes('not found')) {
        return res.status(404).json({ success: false, message: error.message });
      }
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }

  /**
   * DELETE /budgets/:id
   * Delete category budget item
   */
  async deleteBudget(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const id = req.params.id as string;
      await budgetService.deleteCategoryBudget(userId, id);

      return res.status(200).json({
        success: true,
        message: 'Budget deleted successfully',
      });
    } catch (error: any) {
      if (error.message.includes('not found')) {
        return res.status(404).json({ success: false, message: error.message });
      }
      return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
  }
}

export const budgetController = new BudgetController();

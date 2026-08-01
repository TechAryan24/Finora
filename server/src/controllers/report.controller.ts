import { Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { reportService } from '../services/report.service';

// ─── Shared helpers ────────────────────────────────────────────────────────────

function parseDate(str: string | undefined, fallback: Date): Date {
  if (!str) return fallback;
  const d = new Date(str);
  return isNaN(d.getTime()) ? fallback : d;
}

function buildDateRange(req: Request): { startDate: Date; endDate: Date } {
  const now = new Date();
  const defaultStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const defaultEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const startDate = parseDate(req.query.startDate as string, defaultStart);
  const endDate = parseDate(req.query.endDate as string, defaultEnd);
  endDate.setHours(23, 59, 59, 999);

  return { startDate, endDate };
}

async function resolveAccountIds(req: Request, userId: string): Promise<string[]> {
  const accountId = req.query.accountId as string | undefined;
  return reportService.resolveAccountIds(userId, accountId);
}

// ─── Controller ────────────────────────────────────────────────────────────────

export class ReportController {
  /** GET /reports/summary */
  async getSummary(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { startDate, endDate } = buildDateRange(req);
      const accountIds = await resolveAccountIds(req, userId);
      const data = await reportService.getSummary(userId, startDate, endDate, accountIds);

      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /reports/cash-flow?granularity=daily|weekly|monthly */
  async getCashFlow(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { startDate, endDate } = buildDateRange(req);
      const accountIds = await resolveAccountIds(req, userId);
      const granularity = (req.query.granularity as 'daily' | 'weekly' | 'monthly') || 'daily';

      const data = await reportService.getCashFlow(userId, startDate, endDate, accountIds, granularity);
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /reports/category-breakdown?type=EXPENSE|INCOME */
  async getCategoryBreakdown(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { startDate, endDate } = buildDateRange(req);
      const accountIds = await resolveAccountIds(req, userId);
      const type = (req.query.type as 'INCOME' | 'EXPENSE') || 'EXPENSE';

      const data = await reportService.getCategoryBreakdown(userId, startDate, endDate, accountIds, type);
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /reports/monthly-trend */
  async getMonthlyTrend(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { startDate, endDate } = buildDateRange(req);
      const accountIds = await resolveAccountIds(req, userId);

      const data = await reportService.getMonthlyTrend(userId, startDate, endDate, accountIds);
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /reports/largest-transactions */
  async getLargestTransactions(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { startDate, endDate } = buildDateRange(req);
      const accountIds = await resolveAccountIds(req, userId);

      const data = await reportService.getLargestTransactions(userId, startDate, endDate, accountIds);
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /reports/heatmap */
  async getHeatmap(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { startDate, endDate } = buildDateRange(req);
      const accountIds = await resolveAccountIds(req, userId);

      const data = await reportService.getHeatmap(userId, startDate, endDate, accountIds);
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /reports/recurring */
  async getRecurring(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const accountIds = await resolveAccountIds(req, userId);
      const data = await reportService.getRecurring(userId, accountIds);
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /reports/budget-vs-actual?month=7&year=2026 */
  async getBudgetVsActual(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const now = new Date();
      const month = parseInt(req.query.month as string) || now.getMonth() + 1;
      const year = parseInt(req.query.year as string) || now.getFullYear();
      const accountIds = await resolveAccountIds(req, userId);

      const data = await reportService.getBudgetVsActual(userId, month, year, accountIds);
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /reports/insights */
  async getInsights(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { startDate, endDate } = buildDateRange(req);
      const accountIds = await resolveAccountIds(req, userId);

      const data = await reportService.getInsights(userId, startDate, endDate, accountIds);
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /reports/health-score */
  async getHealthScore(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const userPref = await prisma.userPreference.findUnique({ where: { userId } });
      if (userPref && userPref.enableHealthScore === false) {
        return res.json({
          success: true,
          disabled: true,
          message: 'Financial Health Score is disabled in your AI preferences. Enable it in Settings to view calculations.',
          data: { disabled: true, score: null, grade: 'N/A', rating: 'Disabled in Settings' }
        });
      }

      const { startDate, endDate } = buildDateRange(req);
      const accountIds = await resolveAccountIds(req, userId);

      const data = await reportService.getHealthScore(userId, startDate, endDate, accountIds);
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /reports/home-feed */
  async getHomeFeed(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { startDate, endDate } = buildDateRange(req);
      const accountIds = await resolveAccountIds(req, userId);

      const data = await reportService.getHomeFeed(userId, startDate, endDate, accountIds);
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const reportController = new ReportController();

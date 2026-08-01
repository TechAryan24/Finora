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

  /**
   * POST /reports/export
   * Generate report data and return PDF, Excel, or CSV stream download
   */
  async exportReport(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { startDate, endDate } = buildDateRange(req);
      const format = ((req.body.format || req.query.format || 'PDF') as string).toUpperCase();
      const timeframe = ((req.body.timeframe || req.query.timeframe || 'MONTHLY') as string).toUpperCase();

      const { reportGeneratorService } = await import('../services/reports/reportGenerator.service');
      const { pdfReportBuilder } = await import('../services/reports/pdfReportBuilder');
      const { excelReportBuilder } = await import('../services/reports/excelReportBuilder');
      const { csvReportBuilder } = await import('../services/reports/csvReportBuilder');

      const reportData = await reportGeneratorService.generateReportData({
        userId,
        startDate,
        endDate,
        timeframe,
      });

      // Record in Report History database
      await prisma.reportHistory.create({
        data: {
          userId,
          reportType: `${timeframe} Executive Report`,
          format: (format as any) || 'PDF',
          dateRange: reportData.periodLabel,
          status: 'COMPLETED',
        },
      });

      if (format === 'EXCEL' || format === 'XLSX') {
        const buffer = await excelReportBuilder.buildExcel(reportData);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=Finora_Report_${reportData.startDate}_to_${reportData.endDate}.xlsx`);
        return res.send(buffer);
      } else if (format === 'CSV') {
        const csvString = csvReportBuilder.buildCSV(reportData);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=Finora_Report_${reportData.startDate}_to_${reportData.endDate}.csv`);
        return res.send(csvString);
      } else {
        // PDF default
        const buffer = await pdfReportBuilder.buildPDF(reportData);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename=Finora_Report_${reportData.startDate}_to_${reportData.endDate}.pdf`);
        return res.send(buffer);
      }
    } catch (err: any) {
      console.error('[ReportController] Export report error:', err);
      return res.status(500).json({ success: false, message: err.message || 'Failed to export report' });
    }
  }

  /**
   * POST /reports/send-email
   * Generate report, create PDF, and send smart HTML email to user
   */
  async sendEmailReport(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { startDate, endDate } = buildDateRange(req);
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user?.email) return res.status(400).json({ success: false, message: 'User email not found' });

      const recipientEmail = (req.body.email || user.email).trim();

      const { reportGeneratorService } = await import('../services/reports/reportGenerator.service');
      const { pdfReportBuilder } = await import('../services/reports/pdfReportBuilder');
      const { emailService } = await import('../services/reports/email.service');

      const reportData = await reportGeneratorService.generateReportData({
        userId,
        startDate,
        endDate,
      });

      const pdfBuffer = await pdfReportBuilder.buildPDF(reportData);

      const result = await emailService.sendReportEmail({
        userId,
        recipientEmail,
        reportData,
        pdfBuffer,
      });

      await prisma.reportHistory.create({
        data: {
          userId,
          reportType: 'Emailed Executive Report',
          format: 'PDF',
          dateRange: reportData.periodLabel,
          status: 'SENT_EMAIL',
          sentToEmail: recipientEmail,
        },
      });

      const message = result.isResendActive
        ? `Report successfully delivered to ${recipientEmail} via Resend!`
        : `Report generated! Paste your free RESEND_API_KEY=re_... in server/.env to send directly to your inbox.`;

      return res.json({
        success: true,
        message,
        messageId: result.messageId,
        isResendActive: result.isResendActive,
      });
    } catch (err: any) {
      console.error('[ReportController] Send email error:', err);
      return res.status(500).json({ success: false, message: err.message || 'Failed to send report email' });
    }
  }

  /** GET /reports/preferences */
  async getPreferences(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      let pref = await prisma.reportPreference.findUnique({ where: { userId } });
      if (!pref) {
        pref = await prisma.reportPreference.create({ data: { userId } });
      }
      return res.json({ success: true, data: pref });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** PUT /reports/preferences */
  async updatePreferences(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const pref = await prisma.reportPreference.upsert({
        where: { userId },
        update: req.body,
        create: { userId, ...req.body },
      });
      return res.json({ success: true, data: pref });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /reports/schedules */
  async getSchedules(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const schedules = await prisma.scheduledReport.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
      return res.json({ success: true, data: schedules });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** POST /reports/schedules */
  async createSchedule(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const { frequency, format, deliveryDay, deliveryTime, timeZone, includeCharts, includeAiInsights, isActive } = req.body;

      const schedule = await prisma.scheduledReport.create({
        data: {
          userId,
          frequency: (frequency || 'MONTHLY') as any,
          format: (format || 'PDF') as any,
          deliveryDay: deliveryDay ?? 1,
          deliveryTime: deliveryTime || '09:00',
          timeZone: timeZone || 'IST / UTC+05:30',
          includeCharts: includeCharts ?? true,
          includeAiInsights: includeAiInsights ?? true,
          isActive: isActive ?? true,
          nextRunAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });

      return res.json({ success: true, data: schedule, message: 'Report schedule created successfully' });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** DELETE /reports/schedules/:id */
  async deleteSchedule(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const id = String(req.params.id);
      await prisma.scheduledReport.deleteMany({ where: { id, userId } });
      return res.json({ success: true, message: 'Schedule removed' });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** GET /reports/history */
  async getHistory(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const history = await prisma.reportHistory.findMany({
        where: { userId },
        orderBy: { generatedAt: 'desc' },
        take: 30,
      });
      return res.json({ success: true, data: history });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /** DELETE /reports/history/:id */
  async deleteHistoryItem(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

      const id = String(req.params.id);
      await prisma.reportHistory.deleteMany({ where: { id, userId } });
      return res.json({ success: true, message: 'History item removed' });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const reportController = new ReportController();

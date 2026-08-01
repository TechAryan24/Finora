import cron from 'node-cron';
import { prisma } from '../../prisma/client';
import { reportGeneratorService } from './reportGenerator.service';
import { pdfReportBuilder } from './pdfReportBuilder';
import { emailService } from './email.service';

export class SchedulerService {
  private cronJob: any = null;

  /**
   * Start Cron Scheduler
   */
  startScheduler() {
    console.log('[SchedulerService] ⏰ Automated Report Cron Scheduler Initialized (Running every 5 minutes)...');
    
    // Check every 5 minutes
    this.cronJob = cron.schedule('*/5 * * * *', async () => {
      await this.runScheduledReports();
    });
  }

  /**
   * Evaluate and run pending scheduled report jobs
   */
  async runScheduledReports() {
    const now = new Date();
    try {
      const pendingSchedules = await prisma.scheduledReport.findMany({
        where: {
          isActive: true,
          OR: [
            { nextRunAt: { lte: now } },
            { nextRunAt: null },
          ],
        },
        include: {
          user: true,
        },
      });

      if (pendingSchedules.length === 0) return;

      console.log(`[SchedulerService] 🔄 Found ${pendingSchedules.length} pending scheduled reports to deliver...`);

      for (const schedule of pendingSchedules) {
        try {
          const { startDate, endDate } = this.calculateDateRange(schedule.frequency);

          const reportData = await reportGeneratorService.generateReportData({
            userId: schedule.userId,
            startDate,
            endDate,
            timeframe: schedule.frequency,
          });

          const pdfBuffer = await pdfReportBuilder.buildPDF(reportData);

          await emailService.sendReportEmail({
            userId: schedule.userId,
            recipientEmail: schedule.user.email,
            reportData,
            pdfBuffer,
          });

          // Record in report_history
          await prisma.reportHistory.create({
            data: {
              userId: schedule.userId,
              reportType: `Automated ${schedule.frequency} Executive Report`,
              format: schedule.format,
              dateRange: reportData.periodLabel,
              status: 'SENT_EMAIL',
              sentToEmail: schedule.user.email,
            },
          });

          // Calculate next run date
          const nextRun = this.calculateNextRun(schedule.frequency, schedule.deliveryDay);

          await prisma.scheduledReport.update({
            where: { id: schedule.id },
            data: {
              lastRunAt: now,
              nextRunAt: nextRun,
            },
          });

          console.log(`[SchedulerService] ✅ Delivered ${schedule.frequency} report to ${schedule.user.email}`);
        } catch (jobErr: any) {
          console.error(`[SchedulerService] ❌ Failed to execute scheduled report ${schedule.id}:`, jobErr);
          
          await prisma.reportHistory.create({
            data: {
              userId: schedule.userId,
              reportType: `Automated ${schedule.frequency} Executive Report`,
              format: schedule.format,
              dateRange: 'Automated Job',
              status: 'FAILED',
              sentToEmail: schedule.user.email,
            },
          });
        }
      }
    } catch (err) {
      console.error('[SchedulerService] Error running scheduled report runner:', err);
    }
  }

  private calculateDateRange(frequency: string): { startDate: Date; endDate: Date } {
    const endDate = new Date();
    const startDate = new Date();

    if (frequency === 'WEEKLY') {
      startDate.setDate(endDate.getDate() - 7);
    } else if (frequency === 'MONTHLY') {
      startDate.setMonth(endDate.getMonth() - 1);
    } else if (frequency === 'QUARTERLY') {
      startDate.setMonth(endDate.getMonth() - 3);
    } else if (frequency === 'YEARLY') {
      startDate.setFullYear(endDate.getFullYear() - 1);
    } else {
      startDate.setDate(endDate.getDate() - 30);
    }

    return { startDate, endDate };
  }

  private calculateNextRun(frequency: string, deliveryDay: number): Date {
    const next = new Date();
    if (frequency === 'WEEKLY') {
      next.setDate(next.getDate() + 7);
    } else if (frequency === 'MONTHLY') {
      next.setMonth(next.getMonth() + 1);
    } else if (frequency === 'QUARTERLY') {
      next.setMonth(next.getMonth() + 3);
    } else if (frequency === 'YEARLY') {
      next.setFullYear(next.getFullYear() + 1);
    } else {
      next.setDate(next.getDate() + 30);
    }
    return next;
  }
}

export const schedulerService = new SchedulerService();

import { Resend } from 'resend';
import { DetailedReportPayload } from './reportGenerator.service';
import { prisma } from '../../prisma/client';

export interface SendEmailReportParams {
  userId: string;
  recipientEmail: string;
  reportData: DetailedReportPayload;
  pdfBuffer: Buffer;
}

export class EmailService {
  private resendClient: Resend | null = null;

  private getResend(): Resend | null {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (!apiKey) return null;
    if (!this.resendClient) {
      this.resendClient = new Resend(apiKey);
    }
    return this.resendClient;
  }

  /**
   * Render Smart Responsive HTML Email Body
   */
  private renderHTMLEmail(data: DetailedReportPayload): string {
    const primaryColor = '#635BFF';
    const darkBg = '#0F172A';
    const lightBg = '#F8FAFC';

    const formattedIncome = `${data.user.currency}${data.metrics.totalIncome.toLocaleString()}`;
    const formattedExpenses = `${data.user.currency}${data.metrics.totalExpenses.toLocaleString()}`;
    const formattedSavings = `${data.user.currency}${data.metrics.netSavings.toLocaleString()}`;
    const formattedTopCat = `${data.metrics.topCategory} (${data.user.currency}${data.metrics.topCategoryAmount.toLocaleString()})`;
    const formattedLargestTx = `${data.user.currency}${data.metrics.largestTransactionAmount.toLocaleString()} at ${data.metrics.largestTransactionMerchant}`;

    const recListHtml = data.aiRecommendations
      .map((r) => `<li style="margin-bottom: 6px; color: #334155; font-size: 13px;">${r}</li>`)
      .join('');

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Finora Financial Report</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F1F5F9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #F1F5F9; padding: 24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #FFFFFF; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06);">
          
          <!-- Header Banner -->
          <tr>
            <td style="background-color: ${darkBg}; padding: 32px 28px; text-align: left;">
              <table width="100%">
                <tr>
                  <td>
                    <h1 style="margin: 0; color: #FFFFFF; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">Finora</h1>
                    <p style="margin: 4px 0 0 0; color: #94A3B8; font-size: 13px; font-weight: 500;">AI-POWERED FINANCIAL INTELLIGENCE</p>
                  </td>
                  <td align="right">
                    <span style="background-color: ${primaryColor}; color: #FFFFFF; font-size: 11px; font-weight: 700; padding: 6px 12px; border-radius: 20px; text-transform: uppercase;">
                      ${data.periodLabel}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 28px;">
              <h2 style="margin: 0 0 8px 0; color: #0F172A; font-size: 20px; font-weight: 700;">Hello ${data.user.name} 👋</h2>
              <p style="margin: 0 0 24px 0; color: #64748B; font-size: 14px; line-height: 1.5;">
                Your executive financial report is ready. Here is a summary of your financial activity and performance.
              </p>

              <!-- Health Score Banner -->
              <table role="presentation" width="100%" style="background-color: #EEF2FF; border-left: 4px solid ${primaryColor}; border-radius: 8px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 16px;">
                    <table width="100%">
                      <tr>
                        <td>
                          <span style="color: ${primaryColor}; font-size: 12px; font-weight: 700; text-transform: uppercase;">❤️ FINANCIAL HEALTH SCORE</span>
                          <h3 style="margin: 4px 0 0 0; color: #1E1B4B; font-size: 22px; font-weight: 800;">${data.metrics.healthScore} / 100</h3>
                        </td>
                        <td align="right">
                          <span style="background-color: #10B981; color: #FFFFFF; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 12px;">
                            ${data.metrics.healthStatus}
                          </span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Executive KPIs Grid -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
                <tr>
                  <td width="48%" style="background-color: #ECFDF5; border-radius: 12px; padding: 16px; border: 1px solid #A7F3D0;">
                    <span style="color: #047857; font-size: 11px; font-weight: 700;">💰 TOTAL INCOME</span>
                    <h4 style="margin: 6px 0 0 0; color: #065F46; font-size: 18px; font-weight: 800;">${formattedIncome}</h4>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" style="background-color: #FEF2F2; border-radius: 12px; padding: 16px; border: 1px solid #FECACA;">
                    <span style="color: #B91C1C; font-size: 11px; font-weight: 700;">💸 TOTAL EXPENSES</span>
                    <h4 style="margin: 6px 0 0 0; color: #991B1B; font-size: 18px; font-weight: 800;">${formattedExpenses}</h4>
                  </td>
                </tr>
                <tr><td height="12"></td></tr>
                <tr>
                  <td width="48%" style="background-color: #F0FDF4; border-radius: 12px; padding: 16px; border: 1px solid #BBF7D0;">
                    <span style="color: #15803D; font-size: 11px; font-weight: 700;">💵 NET SAVINGS</span>
                    <h4 style="margin: 6px 0 0 0; color: #166534; font-size: 18px; font-weight: 800;">${formattedSavings}</h4>
                    <p style="margin: 4px 0 0 0; color: #15803D; font-size: 11px; font-weight: 600;">Savings Rate: ${data.metrics.savingsRate}%</p>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" style="background-color: ${lightBg}; border-radius: 12px; padding: 16px; border: 1px solid #E2E8F0;">
                    <span style="color: #475569; font-size: 11px; font-weight: 700;">🛒 TOP SPENDING CATEGORY</span>
                    <h4 style="margin: 6px 0 0 0; color: #0F172A; font-size: 15px; font-weight: 800;">${formattedTopCat}</h4>
                  </td>
                </tr>
              </table>

              <!-- Detailed Metrics List -->
              <table role="presentation" width="100%" style="background-color: ${lightBg}; border-radius: 12px; padding: 16px; margin-bottom: 24px; border: 1px solid #E2E8F0;">
                <tr>
                  <td style="padding: 4px 0; color: #64748B; font-size: 12px; font-weight: 600;">💳 Largest Outflow:</td>
                  <td style="padding: 4px 0; color: #0F172A; font-size: 12px; font-weight: 700;" align="right">${formattedLargestTx}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; color: #64748B; font-size: 12px; font-weight: 600;">📊 Total Transactions:</td>
                  <td style="padding: 4px 0; color: #0F172A; font-size: 12px; font-weight: 700;" align="right">${data.metrics.transactionCount} transactions</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; color: #64748B; font-size: 12px; font-weight: 600;">🎯 Budget Performance:</td>
                  <td style="padding: 4px 0; color: #0F172A; font-size: 12px; font-weight: 700;" align="right">${data.metrics.budgetStatus}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; color: #64748B; font-size: 12px; font-weight: 600;">📈 Cash Flow Trend:</td>
                  <td style="padding: 4px 0; color: #10B981; font-size: 12px; font-weight: 700;" align="right">${data.metrics.spendingTrend}</td>
                </tr>
              </table>

              <!-- AI Executive Summary Card -->
              <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
                <h4 style="margin: 0 0 8px 0; color: ${primaryColor}; font-size: 14px; font-weight: 700;">🤖 AI Executive Summary</h4>
                <p style="margin: 0 0 14px 0; color: #334155; font-size: 13px; line-height: 1.5;">${data.aiSummary}</p>
                <h5 style="margin: 0 0 8px 0; color: #475569; font-size: 12px; font-weight: 700; text-transform: uppercase;">💡 Top Recommendations</h5>
                <ul style="margin: 0; padding-left: 18px;">
                  ${recListHtml}
                </ul>
              </div>

              <!-- PDF Attachment Callout -->
              <table role="presentation" width="100%" style="text-align: center; margin-bottom: 16px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 14px 0; color: #64748B; font-size: 13px;">📄 Your complete itemized report with category charts is attached as a PDF.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #F1F5F9; padding: 20px; text-align: center; border-top: 1px solid #E2E8F0;">
              <p style="margin: 0; color: #94A3B8; font-size: 12px;">Thank you for using Finora. Helping you make smarter financial decisions.</p>
              <p style="margin: 4px 0 0 0; color: #CBD5E1; font-size: 11px;">© 2026 Finora AI Inc. All rights reserved.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
  }

  /**
   * Send Financial Report via Resend API
   */
  async sendReportEmail(params: SendEmailReportParams): Promise<{ success: boolean; messageId?: string; isResendActive: boolean }> {
    const resend = this.getResend();
    const subject = `Your ${params.reportData.periodLabel} Finora Financial Report`;

    if (!resend) {
      console.warn(`\n⚠️  [EmailService] RESEND_API_KEY is missing in server/.env.`);
      console.warn(`   Get a free Resend API key at https://resend.com and add RESEND_API_KEY=re_... to server/.env\n`);

      await prisma.emailLog.create({
        data: {
          userId: params.userId,
          recipient: params.recipientEmail,
          subject,
          status: 'PENDING_KEY',
          error: 'RESEND_API_KEY missing in server/.env',
        },
      });

      return {
        success: true,
        isResendActive: false,
        messageId: 'mock_sandbox_id',
      };
    }

    try {
      const htmlContent = this.renderHTMLEmail(params.reportData);
      const fromAddress = process.env.FROM_EMAIL || 'Finora Reports <onboarding@resend.dev>';

      const response = await resend.emails.send({
        from: fromAddress,
        to: [params.recipientEmail],
        subject,
        html: htmlContent,
        attachments: [
          {
            filename: `Finora_Financial_Report_${params.reportData.startDate}_to_${params.reportData.endDate}.pdf`,
            content: params.pdfBuffer,
          },
        ],
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      console.log(`[EmailService] ✅ Resend Email sent to ${params.recipientEmail} (ID: ${response.data?.id})`);

      await prisma.emailLog.create({
        data: {
          userId: params.userId,
          recipient: params.recipientEmail,
          subject,
          status: 'SENT',
        },
      });

      return { success: true, messageId: response.data?.id, isResendActive: true };
    } catch (err: any) {
      console.error('[EmailService] ❌ Resend send error:', err);

      await prisma.emailLog.create({
        data: {
          userId: params.userId,
          recipient: params.recipientEmail,
          subject,
          status: 'FAILED',
          error: err?.message || String(err),
        },
      });

      throw new Error(`Failed to send email via Resend: ${err?.message || err}`);
    }
  }
}

export const emailService = new EmailService();

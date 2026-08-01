import PDFDocument from 'pdfkit';
import { DetailedReportPayload } from './reportGenerator.service';

export class PDFReportBuilder {
  /**
   * Build a PDF buffer from DetailedReportPayload
   */
  async buildPDF(data: DetailedReportPayload): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 40, size: 'A4' });
        const buffers: Buffer[] = [];

        doc.on('data', (chunk) => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', (err) => reject(err));

        const primaryColor = '#635BFF';
        const darkColor = '#0F172A';
        const mutedColor = '#64748B';
        const emeraldColor = '#10B981';
        const borderBgColor = '#F1F5F9';

        const fmtCurr = (amount: number) => {
          const symbol = data.user.currency === '₹' ? 'INR ' : data.user.currency;
          return `${symbol}${amount.toLocaleString()}`;
        };

        // ── 1. Header & Branding ──────────────────────────────────────────
        doc.rect(40, 40, 515, 65).fill('#F8FAFC');
        doc.rect(40, 40, 5, 65).fill(primaryColor);

        doc.fillColor(primaryColor).fontSize(22).font('Helvetica-Bold').text('Finora', 55, 52);
        doc.fillColor(mutedColor).fontSize(10).font('Helvetica').text('AI-POWERED FINANCIAL REPORT', 55, 78);

        doc.fillColor(darkColor).fontSize(11).font('Helvetica-Bold').text(data.user.name, 380, 52, { align: 'right' });
        doc.fillColor(mutedColor).fontSize(9).font('Helvetica').text(`Period: ${data.periodLabel}`, 380, 68, { align: 'right' });
        doc.fillColor(mutedColor).fontSize(8).font('Helvetica').text(`Generated: ${data.generatedAt}`, 380, 82, { align: 'right' });

        doc.y = 120;

        // ── 2. Executive Summary Metrics Grid ────────────────────────────
        doc.fillColor(darkColor).fontSize(13).font('Helvetica-Bold').text('Executive Overview', 40, doc.y);
        doc.moveDown(0.5);

        const cardY = doc.y;
        const cardWidth = 120;
        const cardHeight = 55;

        // Metric Card 1: Health Score
        doc.rect(40, cardY, cardWidth, cardHeight).fillAndStroke('#EEF2FF', '#C7D2FE');
        doc.fillColor(primaryColor).fontSize(8).font('Helvetica-Bold').text('HEALTH SCORE', 48, cardY + 8);
        doc.fillColor(primaryColor).fontSize(15).font('Helvetica-Bold').text(`${data.metrics.healthScore}/100`, 48, cardY + 22);
        doc.fillColor(emeraldColor).fontSize(8).font('Helvetica').text(`Status: ${data.metrics.healthStatus}`, 48, cardY + 41);

        // Metric Card 2: Income
        doc.rect(170, cardY, cardWidth, cardHeight).fillAndStroke('#ECFDF5', '#A7F3D0');
        doc.fillColor('#047857').fontSize(8).font('Helvetica-Bold').text('TOTAL INCOME', 178, cardY + 8);
        doc.fillColor('#047857').fontSize(12.5).font('Helvetica-Bold').text(fmtCurr(data.metrics.totalIncome), 178, cardY + 24);

        // Metric Card 3: Expenses
        doc.rect(300, cardY, cardWidth, cardHeight).fillAndStroke('#FEF2F2', '#FECACA');
        doc.fillColor('#B91C1C').fontSize(8).font('Helvetica-Bold').text('TOTAL EXPENSES', 308, cardY + 8);
        doc.fillColor('#B91C1C').fontSize(12.5).font('Helvetica-Bold').text(fmtCurr(data.metrics.totalExpenses), 308, cardY + 24);

        // Metric Card 4: Net Savings
        doc.rect(430, cardY, cardWidth, cardHeight).fillAndStroke('#F0FDF4', '#BBF7D0');
        doc.fillColor('#15803D').fontSize(8).font('Helvetica-Bold').text('NET SAVINGS', 438, cardY + 8);
        doc.fillColor('#15803D').fontSize(12.5).font('Helvetica-Bold').text(fmtCurr(data.metrics.netSavings), 438, cardY + 24);
        doc.fillColor('#15803D').fontSize(8).font('Helvetica').text(`Rate: ${data.metrics.savingsRate}%`, 438, cardY + 41);

        doc.y = cardY + cardHeight + 20;

        // ── 3. AI Executive Summary & Recommendations (DYNAMIC HEIGHT) ────
        const cardStartY = doc.y;

        // Calculate heights dynamically to avoid overlapping text
        doc.fontSize(9).font('Helvetica');
        const summaryTextHeight = doc.heightOfString(data.aiSummary, { width: 490 });

        doc.fontSize(8.5).font('Helvetica');
        let totalRecsHeight = 0;
        const recHeights = data.aiRecommendations.map((rec) => {
          const h = doc.heightOfString(`• ${rec}`, { width: 480 });
          totalRecsHeight += h + 4;
          return h;
        });

        const dynamicCardHeight = 20 + summaryTextHeight + 12 + 14 + totalRecsHeight + 12;

        // Background Card Fill
        doc.rect(40, cardStartY, 515, dynamicCardHeight).fill('#F8FAFC');
        doc.rect(40, cardStartY, 4, dynamicCardHeight).fill(primaryColor);

        // Render AI Header Title
        let currentY = cardStartY + 10;
        doc.fillColor(primaryColor).fontSize(11).font('Helvetica-Bold').text('AI Financial Summary & Guidance', 52, currentY);
        currentY += 16;

        // Render AI Summary Paragraph
        doc.fillColor(darkColor).fontSize(9).font('Helvetica').text(data.aiSummary, 52, currentY, { width: 490 });
        currentY += summaryTextHeight + 10;

        // Render Recommended Actions Subheading
        doc.fillColor(mutedColor).fontSize(8).font('Helvetica-Bold').text('RECOMMENDED ACTIONS:', 52, currentY);
        currentY += 12;

        // Render Recommendation Bullet Points Dynamically
        data.aiRecommendations.forEach((rec, idx) => {
          doc.fillColor(darkColor).fontSize(8.5).font('Helvetica').text(`• ${rec}`, 58, currentY, { width: 480 });
          currentY += (recHeights[idx] || 12) + 4;
        });

        doc.y = cardStartY + dynamicCardHeight + 20;

        // ── 4. Category Breakdown Table ──────────────────────────────────
        doc.fillColor(darkColor).fontSize(12).font('Helvetica-Bold').text('Top Spending Categories', 40, doc.y);
        doc.moveDown(0.4);

        let tableY = doc.y;
        doc.rect(40, tableY, 515, 20).fill('#E2E8F0');
        doc.fillColor(darkColor).fontSize(9).font('Helvetica-Bold').text('Category', 50, tableY + 5);
        doc.fillColor(darkColor).fontSize(9).font('Helvetica-Bold').text('Amount', 320, tableY + 5, { width: 100, align: 'right' });
        doc.fillColor(darkColor).fontSize(9).font('Helvetica-Bold').text('Share', 440, tableY + 5, { width: 100, align: 'right' });

        tableY += 20;
        const topCategories = data.categoryBreakdown.slice(0, 5);

        if (topCategories.length === 0) {
          doc.fillColor(mutedColor).fontSize(9).font('Helvetica').text('No category spending recorded for this period.', 50, tableY + 6);
          tableY += 22;
        } else {
          topCategories.forEach((cat, idx) => {
            if (idx % 2 === 1) {
              doc.rect(40, tableY, 515, 18).fill('#F8FAFC');
            }
            doc.fillColor(darkColor).fontSize(8.5).font('Helvetica').text(cat.category, 50, tableY + 4);
            doc.fillColor(darkColor).fontSize(8.5).font('Helvetica-Bold').text(fmtCurr(cat.amount), 320, tableY + 4, { width: 100, align: 'right' });
            doc.fillColor(mutedColor).fontSize(8.5).font('Helvetica').text(`${cat.percentage}%`, 440, tableY + 4, { width: 100, align: 'right' });
            tableY += 18;
          });
        }

        doc.y = tableY + 15;

        // ── 5. Largest Transactions Table ────────────────────────────────
        doc.fillColor(darkColor).fontSize(12).font('Helvetica-Bold').text('Largest Outflows', 40, doc.y);
        doc.moveDown(0.4);

        let txTableY = doc.y;
        doc.rect(40, txTableY, 515, 20).fill('#E2E8F0');
        doc.fillColor(darkColor).fontSize(9).font('Helvetica-Bold').text('Merchant / Description', 50, txTableY + 5);
        doc.fillColor(darkColor).fontSize(9).font('Helvetica-Bold').text('Category', 240, txTableY + 5);
        doc.fillColor(darkColor).fontSize(9).font('Helvetica-Bold').text('Date', 360, txTableY + 5);
        doc.fillColor(darkColor).fontSize(9).font('Helvetica-Bold').text('Amount', 440, txTableY + 5, { width: 100, align: 'right' });

        txTableY += 20;
        const topTxs = data.largestTransactions.slice(0, 5);

        if (topTxs.length === 0) {
          doc.fillColor(mutedColor).fontSize(9).font('Helvetica').text('No expense transactions recorded.', 50, txTableY + 6);
          txTableY += 22;
        } else {
          topTxs.forEach((tx, idx) => {
            if (idx % 2 === 1) {
              doc.rect(40, txTableY, 515, 18).fill('#F8FAFC');
            }
            doc.fillColor(darkColor).fontSize(8.5).font('Helvetica-Bold').text(tx.merchant, 50, txTableY + 4, { width: 180 });
            doc.fillColor(mutedColor).fontSize(8.5).font('Helvetica').text(tx.category, 240, txTableY + 4);
            doc.fillColor(mutedColor).fontSize(8.5).font('Helvetica').text(tx.date, 360, txTableY + 4);
            doc.fillColor('#B91C1C').fontSize(8.5).font('Helvetica-Bold').text(fmtCurr(tx.amount), 440, txTableY + 4, { width: 100, align: 'right' });
            txTableY += 18;
          });
        }

        // ── Footer ───────────────────────────────────────────────────────
        doc.rect(40, 770, 515, 30).fill(borderBgColor);
        doc.fillColor(mutedColor).fontSize(8).font('Helvetica').text('Finora AI Personal Finance Platform • Executive Report', 50, 780);
        doc.fillColor(primaryColor).fontSize(8).font('Helvetica-Bold').text('Page 1 of 1', 480, 780, { align: 'right' });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}

export const pdfReportBuilder = new PDFReportBuilder();

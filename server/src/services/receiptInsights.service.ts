import { prisma } from '../prisma/client';

// ─── Types ─────────────────────────────────────────────────────────────────

export type ReceiptInsight = string;

// ─── ReceiptInsightsService ────────────────────────────────────────────────

/**
 * Single Responsibility: generate personalized post-confirmation insights.
 *
 * Queries real transaction history — never fabricates data.
 * Returns up to 3 actionable insights per confirmation.
 * If insufficient history exists, returns an empty array silently.
 */
export class ReceiptInsightsService {
  async generate(
    userId:   string,
    merchant: string,
    amount:   number,
    category: string,
    currency: string
  ): Promise<ReceiptInsight[]> {
    const insights: ReceiptInsight[] = [];
    const now    = new Date();
    const symbol = currency || '₹';

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    try {
      // ── Insight 1: Monthly category spend ──────────────────────────────
      const monthCategoryTx = await prisma.transaction.findMany({
        where: {
          account:  { userId },
          category: { equals: category, mode: 'insensitive' },
          type:     'EXPENSE',
          date:     { gte: monthStart, lte: monthEnd },
        },
        select: { amount: true },
      });

      if (monthCategoryTx.length > 1) {
        const total = monthCategoryTx.reduce((s: number, t: any) => s + t.amount, 0);
        insights.push(
          `You've spent ${symbol}${total.toLocaleString('en-IN', { maximumFractionDigits: 0 })} on ${category} this month across ${monthCategoryTx.length} transactions.`
        );
      }

      // ── Insight 2: Compare against merchant average ────────────────────
      const past90Days = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      const merchantHistory = await prisma.transaction.findMany({
        where: {
          account:  { userId },
          merchant: { equals: merchant, mode: 'insensitive' },
          type:     'EXPENSE',
          date:     { gte: past90Days, lt: monthStart }, // exclude current month
        },
        select: { amount: true },
      });

      if (merchantHistory.length >= 2) {
        const avgAmount = merchantHistory.reduce((s: number, t: any) => s + t.amount, 0) / merchantHistory.length;
        const diffPct   = Math.round(((amount - avgAmount) / avgAmount) * 100);
        const absDiff   = Math.abs(diffPct);

        if (absDiff >= 10) {
          const direction = diffPct > 0 ? 'higher' : 'lower';
          insights.push(
            `This purchase is ${absDiff}% ${direction} than your average ${symbol}${avgAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })} spend at ${merchant}.`
          );
        }
      }

      // ── Insight 3: Visit frequency ────────────────────────────────────
      const past30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const recentVisits = await prisma.transaction.count({
        where: {
          account:  { userId },
          merchant: { equals: merchant, mode: 'insensitive' },
          date:     { gte: past30Days },
        },
      });

      if (recentVisits >= 2) {
        insights.push(
          `You've visited ${merchant} ${recentVisits} time${recentVisits > 1 ? 's' : ''} in the last 30 days.`
        );
      }

      // ── Insight 4: Largest transaction this month (conditional) ────────
      if (insights.length < 2) {
        const monthMax = await prisma.transaction.findFirst({
          where: {
            account:  { userId },
            type:     'EXPENSE',
            date:     { gte: monthStart, lte: monthEnd },
          },
          orderBy: { amount: 'desc' },
          select:  { amount: true, merchant: true },
        });

        if (monthMax && amount >= monthMax.amount) {
          insights.push(
            `This is your largest expense this month so far.`
          );
        }
      }

    } catch (err: any) {
      console.warn('[ReceiptInsightsService] Insight generation error:', err.message);
    }

    // Limit to 3 insights
    const final = insights.slice(0, 3);
    if (final.length > 0) {
      console.log(`[ReceiptInsightsService] ✅ Generated ${final.length} insights`);
    }
    return final;
  }
}

export const receiptInsightsService = new ReceiptInsightsService();

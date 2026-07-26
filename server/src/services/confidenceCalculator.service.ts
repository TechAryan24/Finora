import type { NormalizedReceipt } from './receiptNormalizer.service';

// ─── Scoring Table ─────────────────────────────────────────────────────────

const SCORE_TABLE = {
  merchant:      20,
  date:          20,
  items:         20,
  subtotal:      15,
  tax:           10,
  paymentMethod:  5,
  currency:       5,
  category:       5,
} as const;

// Maximum possible score is 100 (sum of all weights)

// ─── ConfidenceCalculatorService ───────────────────────────────────────────

/**
 * Single Responsibility: compute a deterministic integer confidence score (0–100).
 *
 * Gemini-generated confidence scores are unreliable — this service replaces them
 * with a programmatic calculation based on the presence and validity of each field.
 */
export class ConfidenceCalculatorService {
  /**
   * Calculate confidence for a normalized receipt + predicted category.
   * @param receipt   Normalized receipt
   * @param category  Predicted category string
   * @returns         Integer score 0–100
   */
  calculate(receipt: NormalizedReceipt, category: string): number {
    let score = 0;

    // Merchant: non-empty, not a generic placeholder
    if (receipt.merchant && receipt.merchant.trim().length > 0) {
      score += SCORE_TABLE.merchant;
    }

    // Date: valid YYYY-MM-DD and not today (today = fallback, so less confidence)
    if (receipt.date && /^\d{4}-\d{2}-\d{2}$/.test(receipt.date)) {
      const today = new Date().toISOString().split('T')[0];
      score += receipt.date !== today
        ? SCORE_TABLE.date          // Full points: explicit date from receipt
        : Math.floor(SCORE_TABLE.date * 0.5); // Half points: fallback to today
    }

    // Items: at least one line item extracted
    if (Array.isArray(receipt.items) && receipt.items.length > 0) {
      score += SCORE_TABLE.items;
    }

    // Subtotal: present and non-zero
    if (typeof receipt.subtotal === 'number' && receipt.subtotal > 0) {
      score += SCORE_TABLE.subtotal;
    }

    // Tax: present (even zero is acceptable — means tax was explicitly read)
    if (typeof receipt.tax === 'number') {
      score += SCORE_TABLE.tax;
    }

    // Payment method: not generic "Unknown"
    if (receipt.paymentMethod && receipt.paymentMethod !== 'Unknown') {
      score += SCORE_TABLE.paymentMethod;
    }

    // Currency: present and non-empty
    if (receipt.currency && receipt.currency.trim().length > 0) {
      score += SCORE_TABLE.currency;
    }

    // Category: not the default fallback "Other"
    if (category && category !== 'Other') {
      score += SCORE_TABLE.category;
    }

    const finalScore = Math.min(100, Math.max(0, Math.round(score)));
    console.log(`[ConfidenceCalculatorService] 📊 Confidence Score: ${finalScore}/100`);
    return finalScore;
  }
}

export const confidenceCalculatorService = new ConfidenceCalculatorService();

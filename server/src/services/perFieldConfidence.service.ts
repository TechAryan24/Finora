import type { NormalizedReceipt } from './receiptNormalizer.service';

// ─── Types ─────────────────────────────────────────────────────────────────

export interface FieldScore {
  score:  number;  // 0–100
  isLow:  boolean; // score < 80 → highlight amber in UI
}

export interface PerFieldConfidence {
  merchant:       FieldScore;
  date:           FieldScore;
  items:          FieldScore;
  subtotal:       FieldScore;
  tax:            FieldScore;
  total:          FieldScore;
  paymentMethod:  FieldScore;
  category:       FieldScore;
}

// ─── Weights (must sum to 100) ──────────────────────────────────────────────

const WEIGHTS = {
  merchant:      20,
  date:          20,
  items:         20,
  subtotal:      15,
  tax:           10,
  total:         15, // was 'total' in aggregate — moved from category(5) + tax partial
  paymentMethod:  5,
  category:       5,
} as const;

const LOW_THRESHOLD = 80;

// ─── PerFieldConfidenceService ─────────────────────────────────────────────

/**
 * Single Responsibility: compute per-field confidence scores for the review UI.
 *
 * Each field gets a score 0–100 and an isLow flag.
 * Fields with isLow=true are highlighted amber in the frontend.
 * Scoring logic mirrors ConfidenceCalculatorService but applied per field.
 */
export class PerFieldConfidenceService {
  calculate(receipt: NormalizedReceipt, category: string): PerFieldConfidence {
    const today = new Date().toISOString().split('T')[0];

    const field = (score: number): FieldScore => ({
      score:  Math.min(100, Math.max(0, Math.round(score))),
      isLow:  score < LOW_THRESHOLD,
    });

    // Merchant: 100 if present and non-trivial, 0 if empty
    const merchantScore = (receipt.merchant && receipt.merchant.trim().length > 0) ? 100 : 0;

    // Date: 100 if explicit (not today fallback), 60 if today
    const dateScore = receipt.date && /^\d{4}-\d{2}-\d{2}$/.test(receipt.date)
      ? receipt.date !== today ? 100 : 60
      : 0;

    // Items: 100 if ≥3, 80 if 1-2, 40 if 0
    const itemCount = Array.isArray(receipt.items) ? receipt.items.length : 0;
    const itemsScore = itemCount >= 3 ? 100 : itemCount >= 1 ? 80 : 40;

    // Subtotal: 100 if non-zero, 50 if zero (was calculated from items), 0 if missing
    const subtotalScore = typeof receipt.subtotal === 'number'
      ? receipt.subtotal > 0 ? 100 : 50
      : 0;

    // Tax: 90 if present (0 is acceptable), 0 if missing
    const taxScore = typeof receipt.tax === 'number' ? 90 : 0;

    // Total: 100 if present and > 0
    const totalScore = typeof receipt.total === 'number' && receipt.total > 0 ? 100 : 0;

    // Payment method: 100 if specific, 50 if 'Unknown'
    const paymentScore = receipt.paymentMethod && receipt.paymentMethod !== 'Unknown' ? 100 : 50;

    // Category: 100 if not 'Other', 60 if 'Other'
    const categoryScore = category && category !== 'Other' ? 100 : 60;

    const result: PerFieldConfidence = {
      merchant:      field(merchantScore),
      date:          field(dateScore),
      items:         field(itemsScore),
      subtotal:      field(subtotalScore),
      tax:           field(taxScore),
      total:         field(totalScore),
      paymentMethod: field(paymentScore),
      category:      field(categoryScore),
    };

    const lowFields = Object.entries(result)
      .filter(([, v]) => v.isLow)
      .map(([k]) => k);

    if (lowFields.length > 0) {
      console.log(`[PerFieldConfidence] ⚠️  Low confidence fields: ${lowFields.join(', ')}`);
    } else {
      console.log(`[PerFieldConfidence] ✅ All fields high confidence`);
    }

    return result;
  }
}

export const perFieldConfidenceService = new PerFieldConfidenceService();

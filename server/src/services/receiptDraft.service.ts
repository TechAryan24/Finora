import type { NormalizedReceipt } from './receiptNormalizer.service';
import type { DuplicateCheckResult } from './duplicateDetection.service';
import type { ReceiptCategory } from './categoryPrediction.service';

// ─── Types ─────────────────────────────────────────────────────────────────

export interface ReceiptDraft {
  // Core receipt fields
  merchant:      string;
  date:          string;
  currency:      string;
  subtotal:      number;
  tax:           number;
  discount:      number;
  tip:           number;
  total:         number;
  paymentMethod: string;
  invoiceNumber: string;
  items:         Array<{ name: string; qty: number; price: number }>;

  // AI-derived
  suggestedCategory: string;
  confidenceScore:   number; // integer 0–100

  // Pipeline metadata
  ocrEngine: 'gemini-vision';

  // Upstream checks
  duplicateCheck: DuplicateCheckResult;
  userAccounts:   Array<{ id: string; name: string; type: string; currentBalance: number }>;
}

// ─── ReceiptDraftService ───────────────────────────────────────────────────

/**
 * Single Responsibility: assemble the final ReceiptDraft from all pipeline outputs.
 *
 * This service NEVER writes to the database. It assembles a clean, typed
 * review payload for the frontend. Database writes happen only after the
 * user explicitly confirms via POST /receipts/confirm.
 */
export class ReceiptDraftService {
  /**
   * Build the final draft payload from all pipeline stage outputs.
   */
  buildDraft(
    normalized:     NormalizedReceipt,
    category:       ReceiptCategory,
    confidence:     number,
    duplicateCheck: DuplicateCheckResult,
    userAccounts:   Array<{ id: string; name: string; type: string; currentBalance: number }>
  ): ReceiptDraft {
    const draft: ReceiptDraft = {
      merchant:          normalized.merchant,
      date:              normalized.date,
      currency:          normalized.currency,
      subtotal:          normalized.subtotal,
      tax:               normalized.tax,
      discount:          normalized.discount,
      tip:               normalized.tip,
      total:             normalized.total,
      paymentMethod:     normalized.paymentMethod,
      invoiceNumber:     normalized.invoiceNumber,
      items:             normalized.items,
      suggestedCategory: category,
      confidenceScore:   confidence,
      ocrEngine:         'gemini-vision',
      duplicateCheck,
      userAccounts,
    };

    console.log(
      `[ReceiptDraftService] ✅ Draft Generated — ` +
      `merchant: "${draft.merchant}", total: ${draft.currency}${draft.total}, ` +
      `confidence: ${draft.confidenceScore}%, category: "${draft.suggestedCategory}", ` +
      `duplicate: ${draft.duplicateCheck.isDuplicate}`
    );

    return draft;
  }
}

export const receiptDraftService = new ReceiptDraftService();

import { apiClient } from './apiClient';

// ─── Line Item ──────────────────────────────────────────────────────────────

export interface ExtractedLineItem {
  name:  string;
  qty:   number;
  price: number;
}

// ─── Duplicate Check ────────────────────────────────────────────────────────

export interface DuplicateCheckResult {
  isDuplicate:      boolean;
  confidence:       number;
  reason?:          string;
  duplicateMethod?: 'fingerprint' | 'amount-date' | 'none';
  existingTransaction?: {
    id:       string;
    merchant: string;
    amount:   number;
    date:     string;
    category: string;
  };
}

// ─── Per-Field Confidence ────────────────────────────────────────────────────

export interface FieldScore {
  score: number;  // 0–100
  isLow: boolean; // score < 80 → highlight amber
}

export interface PerFieldConfidence {
  merchant:      FieldScore;
  date:          FieldScore;
  items:         FieldScore;
  subtotal:      FieldScore;
  tax:           FieldScore;
  total:         FieldScore;
  paymentMethod: FieldScore;
  category:      FieldScore;
}

// ─── Scan Response ──────────────────────────────────────────────────────────

/**
 * Full draft payload returned by POST /receipts/scan.
 * No database record is created at this stage — the user reviews and confirms.
 */
export interface ScanReceiptResponse {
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
  items:         ExtractedLineItem[];

  // AI-derived fields
  suggestedCategory: string;
  confidenceScore:   number; // integer 0–100

  // Per-field confidence for UI highlighting
  fieldConfidence: PerFieldConfidence;

  // Quality analysis
  qualityWarnings: string[];
  qualityScore:    number; // 0–100

  // Merchant intelligence
  normalizedMerchant: string;
  merchantProfile: {
    isRecurring: boolean;
    visitCount:  number;
  };

  // Smart account pre-selection
  recommendedAccountId:        string;
  accountRecommendationReason: string;

  // Pipeline metadata
  ocrEngine: 'gemini-vision';

  // Upstream checks
  duplicateCheck: DuplicateCheckResult;
  userAccounts:   Array<{ id: string; name: string; type: string; currentBalance: number }>;
}

// ─── Confirm DTO ────────────────────────────────────────────────────────────

export interface ReceiptCorrections {
  merchantChanged?:      boolean;
  categoryChanged?:      boolean;
  paymentMethodChanged?: boolean;
  accountChanged?:       boolean;
  originalCategory?:     string;
}

export interface ConfirmReceiptDTO {
  accountId?:    string;
  merchant:      string;
  amount:        number;
  category:      string;
  date:          string;
  paymentMethod?: string;
  currency?:     string;
  description?:  string;
  notes?:        string;
  items?:        ExtractedLineItem[];
  corrections?:  ReceiptCorrections;
}

// ─── Confirm Response ───────────────────────────────────────────────────────

export interface AIFeedbackResponse {
  title:         string;
  headline:      string;
  aiCommentary:  string;
  category:      string;
  transactionId: string;
  heroStatus:    'GOOD' | 'FAIR' | 'ATTENTION';
}

export interface ConfirmReceiptResponse {
  success:           boolean;
  aiFeedback:        AIFeedbackResponse;
  receiptInsights:   string[];  // Personalized insights from transaction history
  refreshedInsights: any;
}

// ─── Service ────────────────────────────────────────────────────────────────

export const receiptService = {
  /**
   * Upload receipt image and run the full OCR + intelligence pipeline.
   * Returns a structured editable draft — no transaction is saved yet.
   */
  scanReceipt: async (
    base64Image: string,
    mimeType:    string = 'image/jpeg'
  ): Promise<ScanReceiptResponse> => {
    const res = await apiClient.post('/receipts/scan', { image: base64Image, mimeType });
    return res.data.data as ScanReceiptResponse;
  },

  /**
   * Confirm the reviewed draft and save the transaction to the database.
   * Passes user corrections for continuous learning. Returns receipt insights.
   */
  confirmReceipt: async (dto: ConfirmReceiptDTO): Promise<ConfirmReceiptResponse> => {
    const res = await apiClient.post('/receipts/confirm', dto);
    return res.data.data as ConfirmReceiptResponse;
  },
};

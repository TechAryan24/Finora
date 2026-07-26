import { geminiService } from './gemini.service';

// ─── Types ─────────────────────────────────────────────────────────────────

export interface RawReceiptItem {
  name: string;
  qty: number;
  price: number;
}

export interface RawParsedReceipt {
  merchant: string;
  date: string;
  currency: string;
  subtotal: number;
  tax: number;
  discount: number;
  tip: number;
  total: number;
  paymentMethod: string;
  invoiceNumber: string;
  items: RawReceiptItem[];
}

// ─── ReceiptParserService ──────────────────────────────────────────────────

/**
 * Single Responsibility: convert raw OCR text into a structured JSON object.
 *
 * A focused Gemini prompt instructs the model to produce ONLY a valid JSON
 * object matching the RawParsedReceipt schema. The result is extracted
 * safely (strips markdown fences) and parsed — but NOT yet validated by Zod.
 * Validation is the next pipeline stage.
 *
 * Retries once automatically if the first parse fails (handled by GeminiService).
 */
export class ReceiptParserService {
  private static readonly SCHEMA_EXAMPLE = `{
  "merchant": "Merchant Name",
  "date": "YYYY-MM-DD",
  "currency": "₹",
  "subtotal": 0.00,
  "tax": 0.00,
  "discount": 0.00,
  "tip": 0.00,
  "total": 0.00,
  "paymentMethod": "Cash",
  "invoiceNumber": "",
  "items": [
    { "name": "Item Name", "qty": 1, "price": 0.00 }
  ]
}`;

  private buildPrompt(ocrText: string, today: string): string {
    return `You are a receipt data extraction engine. Convert the following receipt text into valid JSON.

RECEIPT TEXT:
\`\`\`
${ocrText}
\`\`\`

OUTPUT SCHEMA — return ONLY this JSON structure, nothing else:
${ReceiptParserService.SCHEMA_EXAMPLE}

RULES — follow every rule strictly:
1. "merchant": exact merchant/store name from the receipt. Never leave empty.
2. "date": YYYY-MM-DD format. If not visible, use today: ${today}.
3. "currency": the currency symbol found on the receipt (₹, $, €, £, etc.). Default "₹".
4. "subtotal": numeric amount before tax/tip. If missing, calculate from items. Never null.
5. "tax": numeric tax amount. If not present, use 0.
6. "discount": numeric discount amount. If not present, use 0.
7. "tip": numeric tip/gratuity amount. If not present, use 0.
8. "total": numeric final amount charged. Must be a number. Never null.
9. "paymentMethod": Cash, Credit Card, Debit Card, UPI, Digital Wallet, or Unknown.
10. "invoiceNumber": receipt/invoice number if visible, else empty string "".
11. "items": array of every distinct line item. Each item: name (string), qty (integer ≥ 1), price (numeric per-unit price).
12. All monetary values MUST be plain numbers (not strings, not null).
13. "qty" MUST always be an integer.
14. NEVER add markdown, code fences, explanations, or extra fields.
15. Return ONLY the JSON object — no surrounding text.`;
  }

  /**
   * Parse raw OCR text into a structured receipt object.
   * @param ocrText  Raw text from VisionOCRService
   * @returns        Unvalidated parsed receipt object
   */
  async parse(ocrText: string): Promise<RawParsedReceipt> {
    console.log(`[ReceiptParserService] 🔄 Parsing Started — converting OCR text to structured JSON...`);

    const today = new Date().toISOString().split('T')[0];
    const prompt = this.buildPrompt(ocrText, today);

    const rawText = await geminiService.generateText(prompt, 'ReceiptParser');

    const parsed = geminiService.extractJSON(rawText);

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error(
        `Receipt parser returned invalid JSON. Raw response: "${rawText.substring(0, 200)}..."`
      );
    }

    console.log(`[ReceiptParserService] ✅ Parsing Completed — merchant: "${(parsed as any).merchant}", items: ${((parsed as any).items?.length ?? 0)}`);

    return parsed as RawParsedReceipt;
  }
}

export const receiptParserService = new ReceiptParserService();

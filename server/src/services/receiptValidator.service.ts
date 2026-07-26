import { z } from 'zod';

// ─── Zod Schema ────────────────────────────────────────────────────────────

const ReceiptItemSchema = z.object({
  name:  z.string().min(1, 'Item name must not be empty'),
  qty:   z.number().int('qty must be an integer').min(1, 'qty must be at least 1'),
  price: z.number().min(0, 'price must be non-negative'),
});

const ParsedReceiptSchema = z.object({
  merchant:      z.string().min(1, 'Merchant name is required'),
  date:          z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
  currency:      z.string().min(1, 'Currency is required'),
  subtotal:      z.number().min(0, 'subtotal must be non-negative'),
  tax:           z.number().min(0, 'tax must be non-negative'),
  discount:      z.number().min(0, 'discount must be non-negative'),
  tip:           z.number().min(0, 'tip must be non-negative'),
  total:         z.number().positive('total must be a positive number'),
  paymentMethod: z.string().min(1, 'Payment method is required'),
  invoiceNumber: z.string(),
  items:         z.array(ReceiptItemSchema),
});

export type ValidatedReceipt = z.infer<typeof ParsedReceiptSchema>;

// ─── Validation Result ─────────────────────────────────────────────────────

export type ValidationSuccess = { success: true; data: ValidatedReceipt };
export type ValidationFailure = { success: false; errors: string[] };
export type ValidationResult  = ValidationSuccess | ValidationFailure;

// ─── ReceiptValidatorService ───────────────────────────────────────────────

/**
 * Single Responsibility: validate a parsed receipt object against a Zod schema.
 *
 * Malformed AI output is NEVER allowed to continue downstream.
 * Returns a discriminated union: { success, data } | { success, errors }.
 */
export class ReceiptValidatorService {
  /**
   * Validate the raw parsed receipt object.
   * Coerces common AI quirks (e.g. string numbers) before strict validation.
   */
  validate(raw: unknown): ValidationResult {
    // Pre-coerce: convert string numbers to actual numbers for AI robustness
    const coerced = this.coerce(raw);

    const result = ParsedReceiptSchema.safeParse(coerced);

    if (result.success) {
      console.log('[ReceiptValidatorService] ✅ Validation Passed');
      return { success: true, data: result.data };
    }

    const errors = result.error.issues.map(
      (issue) => `${issue.path.join('.')}: ${issue.message}`
    );
    console.error('[ReceiptValidatorService] ❌ Validation Failed:', errors);
    return { success: false, errors };
  }

  /**
   * Attempt to coerce common AI output quirks:
   * - String numbers → actual numbers
   * - Null monetary values → 0
   * - Missing arrays → []
   * - Missing string fields → ''
   */
  private coerce(raw: unknown): unknown {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;

    const obj = { ...(raw as Record<string, unknown>) };

    const numericFields = ['subtotal', 'tax', 'discount', 'tip', 'total'] as const;
    for (const field of numericFields) {
      if (obj[field] === null || obj[field] === undefined) {
        obj[field] = 0;
      } else if (typeof obj[field] === 'string') {
        const parsed = parseFloat(obj[field] as string);
        obj[field] = isNaN(parsed) ? 0 : parsed;
      }
    }

    // Ensure items is always an array
    if (!Array.isArray(obj['items'])) {
      obj['items'] = [];
    } else {
      obj['items'] = (obj['items'] as unknown[]).map((item) => {
        if (!item || typeof item !== 'object') return item;
        const i = { ...(item as Record<string, unknown>) };
        if (typeof i['price'] === 'string') {
          i['price'] = parseFloat(i['price'] as string) || 0;
        }
        if (i['price'] === null || i['price'] === undefined) i['price'] = 0;
        if (typeof i['qty'] === 'string') {
          i['qty'] = parseInt(i['qty'] as string, 10) || 1;
        }
        if (i['qty'] === null || i['qty'] === undefined) i['qty'] = 1;
        if (!i['name']) i['name'] = 'Unnamed Item';
        return i;
      });
    }

    // String defaults
    if (!obj['merchant'])      obj['merchant']      = '';
    if (!obj['currency'])      obj['currency']      = '₹';
    if (!obj['paymentMethod']) obj['paymentMethod'] = 'Unknown';
    if (!obj['invoiceNumber']) obj['invoiceNumber'] = '';
    if (!obj['date'])          obj['date']          = new Date().toISOString().split('T')[0];

    return obj;
  }
}

export const receiptValidatorService = new ReceiptValidatorService();

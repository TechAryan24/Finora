import type { ValidatedReceipt } from './receiptValidator.service';

// ─── Types ─────────────────────────────────────────────────────────────────

export type NormalizedReceipt = ValidatedReceipt;

// ─── Helpers ───────────────────────────────────────────────────────────────

/** Title-case a string: "whole foods market" → "Whole Foods Market" */
function toTitleCase(str: string): string {
  return str.trim().replace(/\w\S*/g, (word) =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  );
}

/** Round a number to 2 decimal places */
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Normalize a YYYY-MM-DD date string, falling back to today if invalid */
function normalizeDate(dateStr: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) return dateStr;
  }
  return new Date().toISOString().split('T')[0];
}

/** Normalize a currency symbol or code */
function normalizeCurrency(currency: string): string {
  const map: Record<string, string> = {
    INR: '₹', RUPEE: '₹', RS: '₹',
    USD: '$', DOLLAR: '$',
    EUR: '€', EURO: '€',
    GBP: '£', POUND: '£',
  };
  const upper = currency.trim().toUpperCase();
  return map[upper] ?? currency.trim();
}

/** Remove duplicate items by name (case-insensitive), summing their quantities */
function deduplicateItems(items: ValidatedReceipt['items']): ValidatedReceipt['items'] {
  const seen = new Map<string, typeof items[0]>();
  for (const item of items) {
    const key = item.name.trim().toLowerCase();
    if (seen.has(key)) {
      const existing = seen.get(key)!;
      seen.set(key, { ...existing, qty: existing.qty + item.qty });
    } else {
      seen.set(key, { ...item, name: item.name.trim() });
    }
  }
  return Array.from(seen.values());
}

// ─── ReceiptNormalizerService ───────────────────────────────────────────────

/**
 * Single Responsibility: normalize a validated receipt object.
 *
 * Normalizations applied:
 * - Merchant name: trim + title-case
 * - Date: YYYY-MM-DD format, fallback to today
 * - Currency: map codes to symbols
 * - All prices: round to 2 decimal places
 * - Items: deduplicate by name, normalize item names
 * - Subtotal: compute from items if missing/zero
 * - Extra spaces removed from all string fields
 */
export class ReceiptNormalizerService {
  normalize(validated: ValidatedReceipt): NormalizedReceipt {
    const merchant      = toTitleCase(validated.merchant.replace(/\s+/g, ' '));
    const date          = normalizeDate(validated.date);
    const currency      = normalizeCurrency(validated.currency);
    const paymentMethod = validated.paymentMethod.trim();
    const invoiceNumber = validated.invoiceNumber.trim();

    // Normalize items
    const rawItems = validated.items.map((item) => ({
      name:  item.name.trim().replace(/\s+/g, ' '),
      qty:   Math.max(1, Math.round(item.qty)),
      price: round2(Math.abs(item.price)),
    }));
    const items = deduplicateItems(rawItems);

    // Recalculate subtotal if zero/missing
    const itemsTotal = items.reduce((sum, i) => sum + i.qty * i.price, 0);
    const subtotal   = validated.subtotal > 0
      ? round2(validated.subtotal)
      : round2(itemsTotal);

    const tax      = round2(Math.abs(validated.tax));
    const discount = round2(Math.abs(validated.discount));
    const tip      = round2(Math.abs(validated.tip));
    const total    = round2(Math.abs(validated.total));

    const normalized: NormalizedReceipt = {
      merchant,
      date,
      currency,
      subtotal,
      tax,
      discount,
      tip,
      total,
      paymentMethod,
      invoiceNumber,
      items,
    };

    console.log(`[ReceiptNormalizerService] ✅ Normalization Completed — merchant: "${merchant}", total: ${currency}${total}, items: ${items.length}`);
    return normalized;
  }
}

export const receiptNormalizerService = new ReceiptNormalizerService();

import { createHash }  from 'crypto';
import { prisma }       from '../prisma/client';

export interface DuplicateCheckResult {
  isDuplicate:          boolean;
  confidence:           number;
  reason?:              string;
  duplicateMethod?:     'fingerprint' | 'amount-date' | 'none';
  existingTransaction?: {
    id:       string;
    merchant: string;
    amount:   number;
    date:     string;
    category: string;
  };
}

// ─── DuplicateDetectionService ─────────────────────────────────────────────

/**
 * Multi-factor duplicate detection.
 *
 * Priority:
 *  1. SHA-256 receipt fingerprint (merchant + total + date + first item name)
 *     — exact match → 99% confidence
 *  2. Amount + date window (48h) + merchant name
 *     — match → 80–95% confidence
 */
export class DuplicateDetectionService {
  /**
   * Generate a SHA-256 fingerprint for a receipt.
   * Used for exact deduplication across scans.
   */
  static buildFingerprint(
    merchant:      string,
    total:         number,
    date:          string,
    firstItemName: string = ''
  ): string {
    const raw = `${merchant.toLowerCase().trim()}|${total.toFixed(2)}|${date}|${firstItemName.toLowerCase().trim()}`;
    return createHash('sha256').update(raw).digest('hex');
  }

  // ── Main check ────────────────────────────────────────────────────────────

  async checkDuplicate(
    userId:        string,
    merchant:      string,
    amount:        number,
    dateStr:       string,
    firstItemName: string = ''
  ): Promise<DuplicateCheckResult> {
    // ── Check 1: Fingerprint match in ReceiptScan history ─────────────────
    try {
      const fingerprint = DuplicateDetectionService.buildFingerprint(
        merchant, amount, dateStr, firstItemName
      );

      const existingScan = await prisma.receiptScan.findFirst({
        where: { userId, receiptHash: fingerprint },
        orderBy: { scannedAt: 'desc' },
      });

      if (existingScan) {
        console.warn(`[DuplicateDetection] ⚠️  Fingerprint match — exact duplicate receipt`);
        return {
          isDuplicate:     true,
          confidence:      0.99,
          reason:          `This receipt was already imported on ${existingScan.scannedAt.toISOString().split('T')[0]}.`,
          duplicateMethod: 'fingerprint',
        };
      }
    } catch (err: any) {
      console.warn('[DuplicateDetection] Fingerprint check error:', err.message);
    }

    // ── Check 2: Amount + date window + merchant match ────────────────────
    try {
      const scanDate = new Date(dateStr);
      if (isNaN(scanDate.getTime())) {
        return { isDuplicate: false, confidence: 0, duplicateMethod: 'none' };
      }

      const startDate = new Date(scanDate.getTime() - 48 * 60 * 60 * 1000);
      const endDate   = new Date(scanDate.getTime() + 48 * 60 * 60 * 1000);

      const existing = await prisma.transaction.findFirst({
        where: {
          account: { userId },
          amount: { gte: amount - 0.5, lte: amount + 0.5 },
          date:   { gte: startDate, lte: endDate },
        },
        select: { id: true, merchant: true, amount: true, date: true, category: true },
      });

      if (existing) {
        const merchantMatch =
          existing.merchant &&
          merchant &&
          existing.merchant.toLowerCase().trim() === merchant.toLowerCase().trim();

        const confidence = merchantMatch ? 0.95 : 0.80;
        const reason = merchantMatch
          ? `A ${merchant} receipt for ₹${amount} already exists from ${existing.date.toISOString().split('T')[0]}.`
          : `A transaction of ₹${amount} was recorded on ${existing.date.toISOString().split('T')[0]}.`;

        console.warn(`[DuplicateDetection] ⚠️  Amount+date match — confidence: ${confidence}`);
        return {
          isDuplicate:     true,
          confidence,
          reason,
          duplicateMethod: 'amount-date',
          existingTransaction: {
            id:       existing.id,
            merchant: existing.merchant || 'Unknown Merchant',
            amount:   existing.amount,
            date:     existing.date.toISOString().split('T')[0],
            category: existing.category,
          },
        };
      }
    } catch (err: any) {
      console.warn('[DuplicateDetection] Amount-date check error:', err.message);
    }

    return { isDuplicate: false, confidence: 0, duplicateMethod: 'none' };
  }

  // ── Record a confirmed scan fingerprint ────────────────────────────────────

  async recordScan(
    userId:        string,
    merchant:      string,
    total:         number,
    currency:      string,
    date:          string,
    confidence:    number,
    qualityScore:  number,
    processingMs:  number,
    firstItemName: string = ''
  ): Promise<void> {
    try {
      const receiptHash = DuplicateDetectionService.buildFingerprint(
        merchant, total, date, firstItemName
      );
      await prisma.receiptScan.create({
        data: {
          userId,
          merchant,
          receiptHash,
          total,
          currency,
          confidence,
          qualityScore,
          processingMs,
          ocrVersion: 'gemini-vision-v2',
        },
      });
      console.log(`[DuplicateDetection] 📝 Scan recorded — fingerprint: ${receiptHash.substring(0, 12)}...`);
    } catch (err: any) {
      console.warn('[DuplicateDetection] recordScan error:', err.message);
    }
  }
}

export const duplicateDetectionService = new DuplicateDetectionService();

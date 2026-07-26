// ─── OcrAnalyticsService ─────────────────────────────────────────────────────
//
// In-memory singleton that accumulates OCR pipeline metrics across all scans
// in the current server process lifetime. Useful for debugging and future
// admin dashboards. No DB writes — metrics reset on server restart.
// ─────────────────────────────────────────────────────────────────────────────

interface ScanRecord {
  processingMs:        number;
  confidence:          number;
  merchantRecognized:  boolean; // merchant !== 'Unknown'
  isDuplicate:         boolean;
  categoryChanged:     boolean; // user changed category on confirm
  qualityScore:        number;
}

export interface OcrStats {
  totalScans:              number;
  avgProcessingMs:         number;
  avgConfidence:           number;
  merchantRecognitionRate: number; // %
  duplicateDetectionRate:  number; // %
  avgQualityScore:         number;
}

export class OcrAnalyticsService {
  private records: ScanRecord[] = [];

  /** Record a completed scan pipeline */
  trackScan(record: ScanRecord): void {
    this.records.push(record);
    console.log(
      `[OcrAnalytics] 📊 Scan recorded — confidence: ${record.confidence}%, ` +
      `processingMs: ${record.processingMs}ms, quality: ${record.qualityScore}%, ` +
      `merchant recognized: ${record.merchantRecognized}`
    );
  }

  /** Get aggregated stats across all scans in this server session */
  getStats(): OcrStats {
    const n = this.records.length;
    if (n === 0) {
      return {
        totalScans:              0,
        avgProcessingMs:         0,
        avgConfidence:           0,
        merchantRecognitionRate: 0,
        duplicateDetectionRate:  0,
        avgQualityScore:         0,
      };
    }

    const sum = (fn: (r: ScanRecord) => number) =>
      this.records.reduce((acc, r) => acc + fn(r), 0);

    const countTrue = (fn: (r: ScanRecord) => boolean) =>
      this.records.filter(fn).length;

    return {
      totalScans:              n,
      avgProcessingMs:         Math.round(sum((r) => r.processingMs) / n),
      avgConfidence:           Math.round(sum((r) => r.confidence) / n),
      merchantRecognitionRate: Math.round((countTrue((r) => r.merchantRecognized) / n) * 100),
      duplicateDetectionRate:  Math.round((countTrue((r) => r.isDuplicate) / n) * 100),
      avgQualityScore:         Math.round(sum((r) => r.qualityScore) / n),
    };
  }

  /** Reset all metrics (useful for testing) */
  reset(): void {
    this.records = [];
  }
}

export const ocrAnalyticsService = new OcrAnalyticsService();

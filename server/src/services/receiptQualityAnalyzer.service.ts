import sharp from 'sharp';

// ─── Types ─────────────────────────────────────────────────────────────────

export interface QualityAnalysis {
  passed:          boolean;
  score:           number;    // 0–100
  warnings:        string[];  // human-readable warnings
  blockPipeline:   boolean;   // true = image is too poor to attempt OCR
  width:           number;
  height:          number;
}

// ─── Thresholds ────────────────────────────────────────────────────────────

const MIN_DIMENSION_PX   = 300;   // below this → block pipeline
const MIN_BRIGHTNESS     = 30;    // mean channel value
const MAX_BRIGHTNESS     = 230;   // mean channel value
const MIN_CONTRAST_STDEV = 12;    // std deviation across channels
const MAX_ASPECT_RATIO   = 6;     // width/height or height/width

// ─── ReceiptQualityAnalyzerService ─────────────────────────────────────────

/**
 * Single Responsibility: analyze image quality BEFORE calling Gemini.
 *
 * Uses Sharp stats() and metadata() — no AI calls.
 * Returns structured warnings the frontend can display.
 * Only blockPipeline=true stops the scan; soft warnings still allow proceeding.
 */
export class ReceiptQualityAnalyzerService {
  /**
   * Analyze a base64 image for receipt OCR suitability.
   * PDFs are passed through with a perfect score (can't analyze without decoding).
   */
  async analyze(base64Input: string, mimeType: string): Promise<QualityAnalysis> {
    // PDFs: skip analysis
    if (mimeType === 'application/pdf') {
      return { passed: true, score: 90, warnings: [], blockPipeline: false, width: 0, height: 0 };
    }

    const cleanBase64 = base64Input.replace(/^data:[^;]+;base64,/, '');

    try {
      const buffer = Buffer.from(cleanBase64, 'base64');
      const image  = sharp(buffer);

      const [metadata, stats] = await Promise.all([
        image.metadata(),
        image.stats(),
      ]);

      const width  = metadata.width  ?? 0;
      const height = metadata.height ?? 0;

      const warnings: string[]  = [];
      let   deductions          = 0;

      // ── Resolution check ────────────────────────────────────────────────
      if (width < MIN_DIMENSION_PX || height < MIN_DIMENSION_PX) {
        warnings.push(`Receipt resolution is too low (${width}×${height}px). Please take a closer photo.`);
        deductions += 60; // Critical — block pipeline
      }

      // ── Brightness check ────────────────────────────────────────────────
      const means = stats.channels.map((c) => c.mean);
      const avgMean = means.reduce((a, b) => a + b, 0) / means.length;

      if (avgMean < MIN_BRIGHTNESS) {
        warnings.push('Receipt photo is too dark. Please improve lighting or use flash.');
        deductions += 30;
      } else if (avgMean > MAX_BRIGHTNESS) {
        warnings.push('Receipt photo is overexposed. Move away from bright light sources.');
        deductions += 20;
      }

      // ── Contrast / blur check ───────────────────────────────────────────
      const stdevs   = stats.channels.map((c) => c.stdev);
      const avgStdev = stdevs.reduce((a, b) => a + b, 0) / stdevs.length;

      if (avgStdev < MIN_CONTRAST_STDEV) {
        warnings.push('Receipt image appears blurry or has very low contrast. Hold the camera steady.');
        deductions += 25;
      }

      // ── Aspect ratio check ──────────────────────────────────────────────
      if (width > 0 && height > 0) {
        const ratio = Math.max(width / height, height / width);
        if (ratio > MAX_ASPECT_RATIO) {
          warnings.push('Receipt appears sideways, rotated, or severely cropped. Please retake the photo.');
          deductions += 15;
        }
      }

      const score          = Math.max(0, Math.min(100, 100 - deductions));
      const blockPipeline  = deductions >= 60; // Only extremely low resolution blocks
      const passed         = warnings.length === 0;

      if (blockPipeline) {
        console.warn(`[ReceiptQualityAnalyzer] ❌ Image quality too poor — blocking pipeline. Score: ${score}/100`);
      } else if (warnings.length > 0) {
        console.warn(`[ReceiptQualityAnalyzer] ⚠️  Quality warnings (${warnings.length}) — proceeding with caution. Score: ${score}/100`);
      } else {
        console.log(`[ReceiptQualityAnalyzer] ✅ Image quality OK — Score: ${score}/100, ${width}×${height}px`);
      }

      return { passed, score, warnings, blockPipeline, width, height };

    } catch (err: any) {
      console.warn('[ReceiptQualityAnalyzer] ⚠️  Quality analysis failed — proceeding anyway:', err.message);
      // Never block the pipeline if analysis itself fails
      return { passed: true, score: 50, warnings: ['Could not analyze image quality.'], blockPipeline: false, width: 0, height: 0 };
    }
  }
}

export const receiptQualityAnalyzerService = new ReceiptQualityAnalyzerService();

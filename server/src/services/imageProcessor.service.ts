import sharp from 'sharp';

// ─── Constants ─────────────────────────────────────────────────────────────

const MAX_DIMENSION_PX = 2048;
const JPEG_QUALITY = 85;

const SUPPORTED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

// ─── Types ─────────────────────────────────────────────────────────────────

export interface ProcessedImage {
  base64: string;
  mimeType: string;
  originalMimeType: string;
  wasProcessed: boolean;
}

// ─── ImageProcessorService ─────────────────────────────────────────────────

/**
 * Single Responsibility: preprocess uploaded receipt images before OCR.
 *
 * - Auto-rotate based on EXIF orientation
 * - Resize if longest side exceeds MAX_DIMENSION_PX
 * - Convert to JPEG and compress at JPEG_QUALITY
 * - Passes PDFs through unchanged (Sharp cannot decode PDF)
 * - Strips base64 data URL prefix if present
 */
export class ImageProcessorService {
  /**
   * Process a base64-encoded image for optimal Gemini Vision input.
   * @param base64Input  Raw base64 string (with or without data URL prefix)
   * @param mimeType     MIME type reported by the client
   * @returns            ProcessedImage ready for Gemini
   */
  async process(base64Input: string, mimeType: string): Promise<ProcessedImage> {
    // Strip data URL prefix: "data:image/png;base64,..."
    const cleanBase64 = base64Input.replace(/^data:[^;]+;base64,/, '');
    const safeMime = mimeType?.toLowerCase() || 'image/jpeg';

    // PDFs pass through — Sharp cannot process them
    if (safeMime === 'application/pdf') {
      console.log('[ImageProcessorService] PDF detected — skipping Sharp processing, passing through.');
      return {
        base64: cleanBase64,
        mimeType: 'application/pdf',
        originalMimeType: safeMime,
        wasProcessed: false,
      };
    }

    // Unknown MIME types: treat as JPEG and attempt processing
    if (!SUPPORTED_IMAGE_MIMES.has(safeMime)) {
      console.warn(`[ImageProcessorService] Unsupported MIME type "${safeMime}" — treating as image/jpeg.`);
    }

    try {
      const inputBuffer = Buffer.from(cleanBase64, 'base64');

      // Auto-rotate → resize → convert to JPEG → compress
      const processed = await sharp(inputBuffer)
        .rotate()                          // Auto-rotate from EXIF
        .resize({
          width: MAX_DIMENSION_PX,
          height: MAX_DIMENSION_PX,
          fit: 'inside',                   // Preserve aspect ratio, never enlarge
          withoutEnlargement: true,
        })
        .jpeg({ quality: JPEG_QUALITY })   // Normalise to JPEG
        .toBuffer();

      const outputBase64 = processed.toString('base64');
      const reductionPct = (((inputBuffer.length - processed.length) / inputBuffer.length) * 100).toFixed(1);

      console.log(`[ImageProcessorService] ✅ Image preprocessed — original: ${(inputBuffer.length / 1024).toFixed(0)}KB → processed: ${(processed.length / 1024).toFixed(0)}KB (${reductionPct}% reduction)`);

      return {
        base64: outputBase64,
        mimeType: 'image/jpeg',
        originalMimeType: safeMime,
        wasProcessed: true,
      };
    } catch (err: any) {
      // If Sharp fails (e.g. corrupted file), throw a clear error
      console.error('[ImageProcessorService] ❌ Image processing failed:', err.message);
      throw new Error(`Image preprocessing failed: ${err.message}. Please upload a valid JPG, PNG, or WEBP file.`);
    }
  }
}

export const imageProcessorService = new ImageProcessorService();

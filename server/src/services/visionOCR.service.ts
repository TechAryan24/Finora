import { geminiService } from './gemini.service';

// ─── VisionOCRService ──────────────────────────────────────────────────────

/**
 * Single Responsibility: extract raw text from a receipt image.
 *
 * Gemini receives the image and is instructed ONLY to transcribe every
 * visible character verbatim. It must never summarize, infer, or return JSON.
 * The raw text string is the output — parsing happens downstream.
 */
export class VisionOCRService {
  private static readonly PROMPT = `You are a precise receipt transcription engine.

Your ONLY task: extract every visible character from this receipt image exactly as printed.

RULES — follow every rule strictly:
1. Preserve every line of text exactly as it appears.
2. Preserve all numbers, prices, totals, subtotals, tax amounts, and tip amounts exactly.
3. Preserve the merchant name, address, date, and time exactly.
4. Preserve all item names and descriptions exactly.
5. Preserve currency symbols exactly (₹, $, €, £, etc.).
6. Preserve the receipt structure — do not reorder lines.
7. Preserve spacing and alignment where readable.
8. NEVER summarize, paraphrase, or interpret the receipt.
9. NEVER calculate or infer missing values.
10. NEVER return JSON, markdown, or any structured format.
11. NEVER add explanatory text, headers, or footers.

Return ONLY the extracted receipt text, exactly as it appears on the document.`;

  /**
   * Extract raw OCR text from a preprocessed image.
   * @param imageBase64  Base64-encoded image (no data URL prefix)
   * @param mimeType     MIME type of the image
   * @returns            Raw receipt text string
   */
  async extractText(imageBase64: string, mimeType: string): Promise<string> {
    console.log(`[VisionOCRService] 🔍 OCR Started — extracting raw text from receipt...`);

    const rawText = await geminiService.generateWithImage(
      VisionOCRService.PROMPT,
      imageBase64,
      mimeType,
      'VisionOCR'
    );

    if (!rawText || rawText.trim().length === 0) {
      throw new Error('Gemini Vision returned empty OCR text. The image may be unreadable, blank, or corrupted.');
    }

    console.log(`[VisionOCRService] ✅ OCR Completed — extracted ${rawText.length} characters`);
    return rawText.trim();
  }
}

export const visionOCRService = new VisionOCRService();

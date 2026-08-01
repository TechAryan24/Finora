import { Request, Response } from 'express';
import { receiptService } from '../services/receipt.service';

export class ReceiptController {
  /**
   * POST /api/receipts/scan
   *
   * Full pipeline: Quality → Image → OCR → Parse → Validate → Normalize →
   * MerchantIntelligence → Category → Confidence → Duplicate → Account Rec → Draft
   *
   * Returns: ScanReceiptResponse (no DB writes)
   */
  async scanReceipt(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      // Guard: check AI API key before doing work
      const hasAIKey = !!(
        (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') ||
        (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_here')
      );
      if (!hasAIKey) {
        return res.status(503).json({
          success: false,
          message: 'AI Vision OCR service is not configured. Set GEMINI_API_KEY or GROQ_API_KEY in server/.env.',
        });
      }

      const { image, mimeType } = req.body;

      if (!image || typeof image !== 'string' || image.trim() === '') {
        return res.status(400).json({
          success: false,
          message: 'Receipt image is required. Send a base64-encoded image string in the "image" field.',
        });
      }

      const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
      const safeMime = allowedMimeTypes.includes(mimeType) ? mimeType : 'image/jpeg';

      console.log(`[ReceiptController] POST /scan — userId: ${userId}, mimeType: ${safeMime}`);

      const result = await receiptService.analyzeReceipt(userId, image, safeMime);

      return res.json({ success: true, data: result });

    } catch (err: any) {
      console.error('[ReceiptController] /scan error:', err.message || err);

      // 503 — Gemini not configured
      if (err.statusCode === 503) {
        return res.status(503).json({
          success: false,
          message: 'Gemini OCR service is not configured.',
        });
      }

      // 422 — Image quality too poor (blockPipeline)
      if (err.qualityWarnings) {
        return res.status(422).json({
          success:         false,
          message:         'Image quality is too poor to scan.',
          qualityWarnings: err.qualityWarnings,
          qualityScore:    err.qualityScore ?? 0,
        });
      }

      // 422 — Zod validation failure
      if (err.message?.startsWith('Receipt validation failed:')) {
        return res.status(422).json({
          success: false,
          message: 'Receipt data could not be validated.',
          errors:  err.message.replace('Receipt validation failed:\n', '').split('\n'),
        });
      }

      return res.status(500).json({
        success: false,
        message: err.message || 'Receipt scan failed. Please ensure the image is clear and try again.',
      });
    }
  }

  /**
   * POST /api/receipts/confirm
   *
   * Saves transaction to DB, applies continuous learning, generates insights.
   * This is the ONLY endpoint that writes to the database.
   *
   * New field: corrections (optional) — { merchantChanged, categoryChanged, ... }
   */
  async confirmReceipt(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const {
        accountId, merchant, amount, category, date,
        paymentMethod, currency, description, notes, items,
        corrections,
      } = req.body;

      if (!merchant || typeof merchant !== 'string' || merchant.trim() === '') {
        return res.status(400).json({ success: false, message: 'Merchant name is required.' });
      }

      const parsedAmount = typeof amount === 'number' ? amount : parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return res.status(400).json({ success: false, message: 'A valid positive amount is required.' });
      }

      console.log(`[ReceiptController] POST /confirm — userId: ${userId}, merchant: ${merchant}, amount: ${parsedAmount}`);

      const result = await receiptService.confirmAndIngestReceipt(userId, {
        accountId,
        merchant:      merchant.trim(),
        amount:        parsedAmount,
        category:      category || 'Other',
        date:          date || new Date().toISOString().split('T')[0],
        paymentMethod,
        currency,
        description,
        notes,
        items,
        corrections,
      });

      return res.json({ success: true, data: result });

    } catch (err: any) {
      console.error('[ReceiptController] /confirm error:', err.message || err);
      return res.status(500).json({
        success: false,
        message: err.message || 'Failed to save receipt transaction.',
      });
    }
  }
}

export const receiptController = new ReceiptController();

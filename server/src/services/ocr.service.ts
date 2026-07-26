/**
 * ocr.service.ts — DEPRECATED
 *
 * This module has been decomposed into the AI Receipt Intelligence Pipeline:
 *
 *   gemini.service.ts           — shared Gemini client + retry + JSON extraction
 *   imageProcessor.service.ts  — Sharp-based image preprocessing
 *   visionOCR.service.ts       — raw text extraction (Gemini Vision)
 *   receiptParser.service.ts   — OCR text → structured JSON
 *   receiptValidator.service.ts — Zod validation
 *   receiptNormalizer.service.ts — normalization
 *   categoryPrediction.service.ts — category prediction
 *   confidenceCalculator.service.ts — deterministic confidence scoring
 *   receiptDraft.service.ts    — draft assembly
 *   receipt.service.ts         — orchestrator
 *
 * This file is kept to avoid import errors in any legacy code.
 * All imports should be updated to use the new services directly.
 *
 * @deprecated Use the individual pipeline services instead.
 */

export { receiptService } from './receipt.service';
export type { ScanReceiptResponse as OCRScanResult } from './receipt.service';

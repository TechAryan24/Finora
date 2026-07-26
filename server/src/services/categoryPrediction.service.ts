import { geminiService } from './gemini.service';

// ─── Constants ─────────────────────────────────────────────────────────────

export const ALLOWED_CATEGORIES = [
  'Groceries',
  'Food & Dining',
  'Shopping',
  'Transportation',
  'Bills & Utilities',
  'Healthcare',
  'Entertainment',
  'Travel',
  'Education',
  'Salary',
  'Investment',
  'Other',
] as const;

export type ReceiptCategory = typeof ALLOWED_CATEGORIES[number];

// ─── CategoryPredictionService ─────────────────────────────────────────────

/**
 * Single Responsibility: predict a single spending category from OCR text.
 *
 * Uses a focused, single-turn Gemini prompt that receives the merchant name
 * and item list extracted from OCR text. Returns ONLY one of the allowed
 * categories. Falls back to 'Other' if the response is unrecognized.
 */
export class CategoryPredictionService {
  /**
   * Predict the spending category from OCR text.
   * Runs in parallel with ReceiptParserService for efficiency.
   *
   * @param ocrText  Raw text from VisionOCRService
   * @returns        One of the ALLOWED_CATEGORIES
   */
  async predict(ocrText: string): Promise<ReceiptCategory> {
    console.log(`[CategoryPredictionService] 🔮 Category Prediction Started...`);

    const prompt = `You are a financial transaction category classifier.

RECEIPT TEXT:
\`\`\`
${ocrText.substring(0, 1500)}
\`\`\`

TASK: Choose exactly ONE category from the list below that best describes this receipt.

ALLOWED CATEGORIES:
${ALLOWED_CATEGORIES.join('\n')}

RULES:
1. Return ONLY the category name — exactly as written above.
2. Do NOT add any explanation, punctuation, or extra text.
3. Do NOT return anything except one of the allowed category names.
4. If you are unsure, return: Other`;

    try {
      const rawResponse = await geminiService.generateText(prompt, 'CategoryPrediction');
      const cleaned = rawResponse.trim();

      // Find exact match (case-insensitive)
      const match = ALLOWED_CATEGORIES.find(
        (cat) => cat.toLowerCase() === cleaned.toLowerCase()
      );

      if (match) {
        console.log(`[CategoryPredictionService] ✅ Category Predicted: "${match}"`);
        return match;
      }

      // Partial match fallback — e.g. "Food & Dining" matched from "food and dining"
      const partial = ALLOWED_CATEGORIES.find(
        (cat) => cleaned.toLowerCase().includes(cat.toLowerCase().split(' ')[0])
      );

      if (partial) {
        console.log(`[CategoryPredictionService] ✅ Category Predicted (partial match): "${partial}" from response: "${cleaned}"`);
        return partial;
      }

      console.warn(`[CategoryPredictionService] ⚠️  Unrecognized category response: "${cleaned}" — defaulting to "Other"`);
      return 'Other';
    } catch (err: any) {
      console.warn(`[CategoryPredictionService] ⚠️  Category prediction failed: ${err.message} — defaulting to "Other"`);
      return 'Other';
    }
  }
}

export const categoryPredictionService = new CategoryPredictionService();

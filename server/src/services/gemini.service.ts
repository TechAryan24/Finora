import { GoogleGenerativeAI, GenerativeModel, Part } from '@google/generative-ai';

// ─── Types ─────────────────────────────────────────────────────────────────

export interface GeminiTextResult {
  text: string;
}

// ─── Constants ─────────────────────────────────────────────────────────────

const MAX_RETRIES = 3;
const RETRY_BASE_DELAY_MS = 500;

// ─── GeminiService ──────────────────────────────────────────────────────────

/**
 * Shared Gemini AI client.
 * Single Responsibility: provide a reusable, retry-capable Gemini interface.
 *
 * - Validates API key on every call (fast-fail with 503 signal)
 * - Retries transient failures with exponential backoff
 * - Provides safe JSON extraction (strip fences → parse → return)
 */
export class GeminiService {
  private client: GoogleGenerativeAI | null = null;
  private modelName: string;

  constructor() {
    this.modelName = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  }

  // ── Private: resolve and cache client ─────────────────────────────────────

  private getClient(): GoogleGenerativeAI {
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey || apiKey.trim() === '' || apiKey === 'your_gemini_api_key_here') {
      const err = new Error('Gemini OCR service is not configured. Set GEMINI_API_KEY in server/.env.');
      (err as any).statusCode = 503;
      throw err;
    }
    if (!this.client) {
      this.client = new GoogleGenerativeAI(apiKey);
    }
    return this.client;
  }

  private getModel(): GenerativeModel {
    return this.getClient().getGenerativeModel({ model: this.modelName });
  }

  // ── Private: exponential backoff retry ────────────────────────────────────

  private async withRetry<T>(fn: () => Promise<T>, label: string): Promise<T> {
    let lastError: Error = new Error('Unknown error');
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        return await fn();
      } catch (err: any) {
        lastError = err;
        // Do not retry on missing API key (503 signal)
        if (err.statusCode === 503) throw err;
        // Do not retry on client errors (4xx from Gemini)
        const isRetryable = !err.message?.includes('API_KEY_INVALID') &&
                            !err.message?.includes('PERMISSION_DENIED');
        if (!isRetryable || attempt === MAX_RETRIES) break;
        const delay = RETRY_BASE_DELAY_MS * Math.pow(2, attempt - 1);
        console.warn(`[GeminiService] ⚠️  ${label} failed (attempt ${attempt}/${MAX_RETRIES}), retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    throw lastError;
  }

  // ── Public: text-only generation ──────────────────────────────────────────

  async generateText(prompt: string, label = 'text generation'): Promise<string> {
    return this.withRetry(async () => {
      const model = this.getModel();
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    }, label);
  }

  // ── Public: image + prompt generation ─────────────────────────────────────

  async generateWithImage(
    prompt: string,
    imageBase64: string,
    mimeType: string,
    label = 'image generation'
  ): Promise<string> {
    return this.withRetry(async () => {
      const model = this.getModel();
      const imagePart: Part = {
        inlineData: {
          data: imageBase64,
          mimeType,
        },
      };
      const result = await model.generateContent([prompt, imagePart]);
      return result.response.text().trim();
    }, label);
  }

  // ── Public: safe JSON extraction ──────────────────────────────────────────

  /**
   * Strip markdown fences from a Gemini response, then JSON.parse().
   * Returns null if the text cannot be parsed.
   */
  extractJSON(rawText: string): unknown | null {
    // Remove ```json ... ``` or ``` ... ``` wrappers
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();

    // Extract first balanced JSON object or array
    const jsonMatch = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (!jsonMatch) return null;

    try {
      return JSON.parse(jsonMatch[1]);
    } catch {
      // Retry on raw cleaned string
      try {
        return JSON.parse(cleaned);
      } catch {
        return null;
      }
    }
  }

  /** Returns the configured model name for logging */
  getModelName(): string {
    return this.modelName;
  }
}

export const geminiService = new GeminiService();

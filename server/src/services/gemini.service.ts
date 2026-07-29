import { unifiedGeminiClient } from '../ai/client/geminiClient';

// ─── Types ─────────────────────────────────────────────────────────────────

export interface GeminiTextResult {
  text: string;
}

// ─── GeminiService ──────────────────────────────────────────────────────────

/**
 * Shared Gemini AI service interface.
 * Delegates to UnifiedGeminiClient for production retry, key prefix logging,
 * and error classification.
 */
export class GeminiService {
  async generateText(prompt: string, label = 'text generation'): Promise<string> {
    return unifiedGeminiClient.generateText(prompt, label);
  }

  async generateWithImage(
    prompt: string,
    imageBase64: string,
    mimeType: string,
    label = 'image generation'
  ): Promise<string> {
    return unifiedGeminiClient.generateWithImage(prompt, imageBase64, mimeType, label);
  }

  /**
   * Strip markdown fences from a Gemini response, then JSON.parse().
   * Returns null if the text cannot be parsed.
   */
  extractJSON(rawText: string): unknown | null {
    if (!rawText) return null;
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();

    const jsonMatch = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (!jsonMatch) return null;

    try {
      return JSON.parse(jsonMatch[1]);
    } catch {
      try {
        return JSON.parse(cleaned);
      } catch {
        return null;
      }
    }
  }

  getModelName(): string {
    return unifiedGeminiClient.getActiveModelName();
  }
}

export const geminiService = new GeminiService();

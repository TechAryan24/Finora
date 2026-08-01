import { unifiedAIClient } from '../ai/client/unifiedAIClient';
import { unifiedGeminiClient } from '../ai/client/geminiClient';
import { unifiedGroqClient } from '../ai/client/groqClient';

// ─── Types ─────────────────────────────────────────────────────────────────

export interface GeminiTextResult {
  text: string;
}

// ─── GeminiService (Unified AI Abstraction) ──────────────────────────────────

/**
 * Shared Unified AI Service Interface.
 * Delegates to UnifiedAIClient for Gemini primary + Groq automatic fallback,
 * in-memory response caching, and structured JSON parsing.
 */
export class GeminiService {
  async generateText(prompt: string, label = 'text generation', timeoutMs = 15000): Promise<string> {
    return unifiedAIClient.generateText(prompt, label, timeoutMs);
  }

  async generateWithImage(
    prompt: string,
    imageBase64: string,
    mimeType: string,
    label = 'image generation',
    timeoutMs = 20000
  ): Promise<string> {
    return unifiedAIClient.generateWithImage(prompt, imageBase64, mimeType, label, timeoutMs);
  }

  async generateStream(
    prompt: string,
    onChunk: (chunkText: string) => void,
    label = 'stream generation'
  ): Promise<string> {
    return unifiedAIClient.generateStream(prompt, onChunk, label);
  }

  /**
   * Strip markdown fences from an LLM response and parse JSON.
   */
  extractJSON<T = unknown>(rawText: string): T | null {
    if (!rawText) return null;
    try {
      return unifiedAIClient.extractJSON<T>(rawText);
    } catch {
      return null;
    }
  }

  getModelName(): string {
    return `${unifiedGeminiClient.getActiveModelName()} (Fallback: ${unifiedGroqClient.getModelName()})`;
  }
}

export const geminiService = new GeminiService();

import { unifiedGeminiClient, classifyGeminiError } from './geminiClient';
import { unifiedGroqClient } from './groqClient';
import { aiCacheManager } from '../cache/aiCacheManager';

export type AIProvider = 'GEMINI' | 'GROQ';

export interface AIExecutionResult {
  text: string;
  provider: AIProvider;
  modelUsed: string;
  cached: boolean;
}

export class UnifiedAIClient {
  private static instance: UnifiedAIClient;

  private constructor() {}

  public static getInstance(): UnifiedAIClient {
    if (!UnifiedAIClient.instance) {
      UnifiedAIClient.instance = new UnifiedAIClient();
    }
    return UnifiedAIClient.instance;
  }

  /**
   * Primary Text Generation Pipeline with 1 Gemini Retry + Groq Failover + Response Caching
   */
  async generateText(
    prompt: string,
    label = 'generateText',
    timeoutMs = 15000,
    bypassCache = false
  ): Promise<string> {
    // 1. Check in-memory cache first
    if (!bypassCache) {
      const cachedResponse = aiCacheManager.get(prompt, label);
      if (cachedResponse) {
        return cachedResponse;
      }
    }

    const requestId = `ai_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    let geminiAttempts = 0;
    const maxGeminiAttempts = 2; // 1 initial + 1 retry

    // 2. Try Primary Provider (Google Gemini) with 1 Retry
    while (geminiAttempts < maxGeminiAttempts) {
      geminiAttempts++;
      try {
        const text = await unifiedGeminiClient.generateText(prompt, `${label}_Gemini`, timeoutMs);
        if (text && text.trim().length > 0) {
          console.log(`[AI Provider] ✅ [${requestId}] ${label} served by GEMINI (${unifiedGeminiClient.getActiveModelName()})`);
          aiCacheManager.set(prompt, text, label);
          return text;
        }
      } catch (geminiErr: any) {
        const classified = classifyGeminiError(geminiErr);
        console.warn(
          `[AI Provider] ⚠️ [${requestId}] Gemini attempt ${geminiAttempts}/${maxGeminiAttempts} failed (${classified.type}): ${classified.userMessage}`
        );

        // If this was attempt 1 and error is retryable, do a brief 400ms backoff and retry Gemini once
        if (geminiAttempts === 1 && classified.isRetryable) {
          await new Promise(res => setTimeout(res, 400));
          continue;
        }

        // Otherwise break and failover to Groq
        break;
      }
    }

    // 3. Fallback Provider (Groq API using OpenAI-compatible SDK)
    try {
      console.log(`[AI Provider] ⚡ [${requestId}] Failover triggering -> Switching to GROQ API (${unifiedGroqClient.getModelName()})...`);
      const groqText = await unifiedGroqClient.generateText(prompt, `${label}_Groq`, timeoutMs);

      if (groqText && groqText.trim().length > 0) {
        console.log(`[AI Provider] ✅ [${requestId}] ${label} served successfully by GROQ (${unifiedGroqClient.getModelName()})`);
        aiCacheManager.set(prompt, groqText, label);
        return groqText;
      }
    } catch (groqErr: any) {
      console.error(`[AI Provider] ❌ [${requestId}] Groq fallback also failed:`, groqErr?.message || groqErr);
    }

    // 4. Graceful Fallback if BOTH providers fail
    throw new Error(
      'Both primary (Gemini) and fallback (Groq) AI providers are currently unavailable. Please check API keys or network connection.'
    );
  }

  /**
   * Multimodal Image + Text Generation Pipeline (Gemini Vision with Groq Vision Fallback)
   */
  async generateWithImage(
    prompt: string,
    imageBase64: string,
    mimeType: string,
    label = 'generateWithImage',
    timeoutMs = 20000
  ): Promise<string> {
    const requestId = `vision_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    let geminiAttempts = 0;
    const maxGeminiAttempts = 2;

    // 1. Try Primary Gemini Vision
    while (geminiAttempts < maxGeminiAttempts) {
      geminiAttempts++;
      try {
        const text = await unifiedGeminiClient.generateWithImage(prompt, imageBase64, mimeType, `${label}_GeminiVision`, timeoutMs);
        if (text && text.trim().length > 0) {
          console.log(`[AI Provider] ✅ [${requestId}] ${label} served by GEMINI VISION`);
          return text;
        }
      } catch (geminiErr: any) {
        const classified = classifyGeminiError(geminiErr);
        console.warn(`[AI Provider] ⚠️ [${requestId}] Gemini Vision attempt ${geminiAttempts}/${maxGeminiAttempts} failed (${classified.type})`);
        if (geminiAttempts === 1 && classified.isRetryable) {
          await new Promise(res => setTimeout(res, 400));
          continue;
        }
        break;
      }
    }

    // 2. Fallback to Groq Vision
    try {
      console.log(`[AI Provider] ⚡ [${requestId}] Failover triggering -> Switching to GROQ VISION API...`);
      const groqText = await unifiedGroqClient.generateWithImage(prompt, imageBase64, mimeType, `${label}_GroqVision`, timeoutMs);
      if (groqText && groqText.trim().length > 0) {
        console.log(`[AI Provider] ✅ [${requestId}] ${label} served successfully by GROQ VISION`);
        return groqText;
      }
    } catch (groqErr: any) {
      console.error(`[AI Provider] ❌ [${requestId}] Groq Vision fallback also failed:`, groqErr?.message || groqErr);
    }

    throw new Error('Both Gemini Vision and Groq Vision providers are currently unavailable for image processing.');
  }

  /**
   * Streaming Text Generation with Failover
   */
  async generateStream(
    prompt: string,
    onChunk: (chunkText: string) => void,
    label = 'generateStream'
  ): Promise<string> {
    const requestId = `stream_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    // Try Gemini Streaming
    try {
      console.log(`[AI Provider] 🌊 [${requestId}] Streaming via GEMINI...`);
      const text = await unifiedGeminiClient.generateStream(prompt, onChunk, `${label}_GeminiStream`);
      if (text && text.trim().length > 0) {
        return text;
      }
    } catch (geminiErr: any) {
      console.warn(`[AI Provider] ⚠️ [${requestId}] Gemini stream failed. Switching to GROQ Stream...`);
    }

    // Fallback to Groq Streaming
    try {
      console.log(`[AI Provider] ⚡ [${requestId}] Streaming via GROQ (${unifiedGroqClient.getModelName()})...`);
      return await unifiedGroqClient.generateStream(prompt, onChunk, `${label}_GroqStream`);
    } catch (groqErr: any) {
      console.error(`[AI Provider] ❌ [${requestId}] Groq stream failed:`, groqErr?.message || groqErr);
      throw new Error('Both Gemini and Groq streaming services failed.');
    }
  }

  /**
   * Utility to extract and parse JSON from raw LLM responses (stripping markdown fences)
   */
  extractJSON<T>(rawText: string): T {
    if (!rawText || typeof rawText !== 'string') {
      throw new Error('Empty text received for JSON extraction');
    }

    let clean = rawText.trim();
    clean = clean.replace(/```json\s*/gi, '');
    clean = clean.replace(/```\s*/g, '');
    clean = clean.trim();

    const start = clean.indexOf('{');
    const arrayStart = clean.indexOf('[');

    let firstCharIndex = -1;
    if (start !== -1 && arrayStart !== -1) {
      firstCharIndex = Math.min(start, arrayStart);
    } else if (start !== -1) {
      firstCharIndex = start;
    } else if (arrayStart !== -1) {
      firstCharIndex = arrayStart;
    }

    if (firstCharIndex !== -1) {
      const end = Math.max(clean.lastIndexOf('}'), clean.lastIndexOf(']'));
      if (end !== -1 && end > firstCharIndex) {
        clean = clean.slice(firstCharIndex, end + 1);
      }
    }

    try {
      return JSON.parse(clean) as T;
    } catch (err: any) {
      console.error('[UnifiedAIClient] ❌ Failed to parse JSON from response string:', clean.slice(0, 200));
      throw new Error(`Invalid JSON format in AI response: ${err?.message || err}`);
    }
  }
}

export const unifiedAIClient = UnifiedAIClient.getInstance();

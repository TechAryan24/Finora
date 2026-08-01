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

export function stripThinkingProcess(rawText: string): string {
  if (!rawText || typeof rawText !== 'string') return '';
  let clean = rawText.trim();

  // 1. Remove complete <think>...</think> tags (case-insensitive)
  clean = clean.replace(/<think>[\s\S]*?<\/think>/gi, '');

  // 2. Remove unclosed <think> blocks
  if (clean.toLowerCase().includes('<think>')) {
    const endThinkIdx = clean.toLowerCase().lastIndexOf('</think>');
    if (endThinkIdx !== -1) {
      clean = clean.substring(endThinkIdx + 8);
    } else {
      clean = clean.replace(/^<think>[\s\S]*?(?=\n\n|\n[#A-Z"]|$)/gi, '');
      clean = clean.replace(/^<think>/i, '');
    }
  }

  // 3. Remove "Here's a thinking process:" lines if left at top
  clean = clean.replace(/^.*Here's a thinking process:[\s\S]*?(?=\n\n|\n[1-9#A-Z]|$)/gi, '');

  // 4. Remove outer quotes if the response is wrapped in quotes
  clean = clean.trim();
  if ((clean.startsWith('"') && clean.endsWith('"')) || (clean.startsWith("'") && clean.endsWith("'"))) {
    clean = clean.substring(1, clean.length - 1).trim();
  }

  return clean;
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
        return stripThinkingProcess(cachedResponse);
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
        const cleanText = stripThinkingProcess(text);
        if (cleanText && cleanText.trim().length > 0) {
          console.log(`[AI Provider] ✅ [${requestId}] ${label} served by GEMINI (${unifiedGeminiClient.getActiveModelName()})`);
          aiCacheManager.set(prompt, cleanText, label);
          return cleanText;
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
      const cleanGroqText = stripThinkingProcess(groqText);

      if (cleanGroqText && cleanGroqText.trim().length > 0) {
        console.log(`[AI Provider] ✅ [${requestId}] ${label} served successfully by GROQ (${unifiedGroqClient.getModelName()})`);
        aiCacheManager.set(prompt, cleanGroqText, label);
        return cleanGroqText;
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
   * Multimodal Image + Text Generation Pipeline (Primary: Groq Vision for Receipt OCR Scanning, Fallback: Gemini Vision)
   */
  async generateWithImage(
    prompt: string,
    imageBase64: string,
    mimeType: string,
    label = 'generateWithImage',
    timeoutMs = 20000
  ): Promise<string> {
    const requestId = `vision_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    // 1. Try Primary Provider (Groq Vision specialized for OCR receipt scanning)
    try {
      console.log(`[AI Provider] ⚡ [${requestId}] ${label} -> Scanning receipt image via GROQ VISION API (${unifiedGroqClient.getVisionModelName()})...`);
      const groqText = await unifiedGroqClient.generateWithImage(prompt, imageBase64, mimeType, `${label}_GroqVision`, timeoutMs);
      if (groqText && groqText.trim().length > 0) {
        console.log(`[AI Provider] ✅ [${requestId}] ${label} served successfully by GROQ VISION (${unifiedGroqClient.getVisionModelName()})`);
        return groqText;
      }
    } catch (groqErr: any) {
      console.warn(`[AI Provider] ⚠️ [${requestId}] Groq Vision primary scan failed:`, groqErr?.message || groqErr);
    }

    // 2. Fallback to Gemini Vision
    let geminiAttempts = 0;
    const maxGeminiAttempts = 2;

    while (geminiAttempts < maxGeminiAttempts) {
      geminiAttempts++;
      try {
        console.log(`[AI Provider] ⚡ [${requestId}] Fallback triggering -> Scanning receipt image via GEMINI VISION API...`);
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

    throw new Error('Both Groq Vision and Gemini Vision providers are currently unavailable for image processing.');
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

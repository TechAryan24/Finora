import { GoogleGenerativeAI, GenerativeModel, Part } from '@google/generative-ai';

// ─── Supported Gemini Models ──────────────────────────────────────
export const SUPPORTED_GEMINI_MODELS = [
  'gemini-3.6-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-2.5-flash'
] as string[];

export type SupportedGeminiModel = string;

export type GeminiErrorType =
  | 'RATE_LIMIT'
  | 'MODEL_NOT_FOUND'
  | 'INVALID_API_KEY'
  | 'NETWORK_ERROR'
  | 'SERVICE_UNAVAILABLE';

export interface ClassifiedGeminiError {
  type: GeminiErrorType;
  isRetryable: boolean;
  statusCode: number;
  userMessage: string;
  originalMessage: string;
}

export function classifyGeminiError(err: any): ClassifiedGeminiError {
  const msg = (err?.message || String(err)).toLowerCase();
  const statusCode = err?.status || err?.statusCode || 500;

  if (msg.includes('429') || msg.includes('quota') || msg.includes('resource_exhausted') || msg.includes('rate_limit')) {
    return {
      type: 'RATE_LIMIT',
      isRetryable: true,
      statusCode: 429,
      userMessage: 'The AI assistant is receiving high traffic right now. Please try again in a few seconds.',
      originalMessage: err?.message || String(err)
    };
  }

  if (msg.includes('404') || msg.includes('not found') || msg.includes('model')) {
    return {
      type: 'MODEL_NOT_FOUND',
      isRetryable: false,
      statusCode: 404,
      userMessage: 'Configured AI model name is invalid or unavailable.',
      originalMessage: err?.message || String(err)
    };
  }

  if (msg.includes('api_key') || msg.includes('invalid') || msg.includes('unauthorized') || msg.includes('permission_denied')) {
    return {
      type: 'INVALID_API_KEY',
      isRetryable: false,
      statusCode: 401,
      userMessage: 'AI service API key is missing or invalid.',
      originalMessage: err?.message || String(err)
    };
  }

  if (msg.includes('fetch') || msg.includes('network') || msg.includes('etimedout') || msg.includes('econnreset')) {
    return {
      type: 'NETWORK_ERROR',
      isRetryable: true,
      statusCode: 503,
      userMessage: 'Network connectivity issue reaching Google Gemini services.',
      originalMessage: err?.message || String(err)
    };
  }

  return {
    type: 'SERVICE_UNAVAILABLE',
    isRetryable: true,
    statusCode: 503,
    userMessage: 'The AI assistant encountered a temporary service processing delay.',
    originalMessage: err?.message || String(err)
  };
}

export class UnifiedGeminiClient {
  private client: GoogleGenerativeAI | null = null;
  private activeModelName: string = 'gemini-3.6-flash';
  private static instance: UnifiedGeminiClient;

  private constructor() {
    this.initAndValidateConfig();
  }

  public static getInstance(): UnifiedGeminiClient {
    if (!UnifiedGeminiClient.instance) {
      UnifiedGeminiClient.instance = new UnifiedGeminiClient();
    }
    return UnifiedGeminiClient.instance;
  }

  /**
   * Validate environment configuration on initialization.
   */
  public initAndValidateConfig() {
    const rawModel = (process.env.GEMINI_MODEL || '').trim();
    const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();

    this.activeModelName = rawModel || 'gemini-3.6-flash';

    const keyPrefix = apiKey ? `${apiKey.slice(0, 8)}...****` : 'MISSING_KEY';
    const configSource = process.env.GEMINI_MODEL ? '.env (GEMINI_MODEL)' : 'default (gemini-3.6-flash)';

    console.log(`\n==================================================`);
    console.log(`🤖 [GeminiClient] Google Gemini AI Engine Initialized`);
    console.log(`   • Loaded Model  : "${this.activeModelName}"`);
    console.log(`   • Config Source : ${configSource}`);
    console.log(`   • SDK Version   : @google/generative-ai v0.24.1`);
    console.log(`   • API Key Prefix: ${keyPrefix}`);

    if (apiKey && !apiKey.startsWith('AIza')) {
      console.warn(`\n⚠️  [GeminiClient] AUTHENTICATION WARNING:`);
      console.warn(`   The configured GEMINI_API_KEY starts with "${apiKey.slice(0, 3)}".`);
      console.warn(`   Standard Google AI Studio API keys ALWAYS start with "AIzaSy".`);
      console.warn(`   If using a non-Google token (e.g. Supabase/OAuth token), Google API will reject it with 401 ACCESS_TOKEN_TYPE_UNSUPPORTED.`);
      console.warn(`   Generate a valid API key at: https://aistudio.google.com/app/apikey and put it in server/.env\n`);
    }
    console.log(`==================================================\n`);
  }

  private getClient(): GoogleGenerativeAI {
    const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      const err = new Error('Gemini API key is unconfigured. Set GEMINI_API_KEY in server/.env.');
      (err as any).statusCode = 401;
      throw err;
    }
    if (!this.client) {
      this.client = new GoogleGenerativeAI(apiKey);
    }
    return this.client;
  }

  private getModel(modelName?: string): GenerativeModel {
    const targetModel = modelName || this.activeModelName;
    return this.getClient().getGenerativeModel({ model: targetModel });
  }

  /**
   * Production Retry Engine with Exponential Backoff
   */
  private async withRetry<T>(fn: (model: GenerativeModel) => Promise<T>, label: string): Promise<T> {
    const maxRetries = 3;
    const baseDelayMs = 600;
    const requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    let lastError: any = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const model = this.getModel();
        return await fn(model);
      } catch (err: any) {
        lastError = err;
        const classified = classifyGeminiError(err);
        
        console.error(`[GeminiClient] ❌ [${requestId}] ${label} attempt ${attempt}/${maxRetries} failed (${classified.type}):`, classified.originalMessage);

        if (!classified.isRetryable || attempt === maxRetries) {
          throw err;
        }

        const delay = baseDelayMs * Math.pow(2, attempt - 1);
        console.warn(`[GeminiClient] ⏳ [${requestId}] Retrying in ${delay}ms...`);
        await new Promise(res => setTimeout(res, delay));
      }
    }

    throw lastError;
  }

  /**
   * Execute Text Generation with request timeout handling
   */
  async generateText(prompt: string, label = 'generateText', timeoutMs = 15000): Promise<string> {
    return this.withRetry(async (model) => {
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Gemini request timed out after ${timeoutMs}ms`)), timeoutMs)
      );

      const apiPromise = (async () => {
        const result = await model.generateContent(prompt);
        return result.response.text().trim();
      })();

      return Promise.race([apiPromise, timeoutPromise]);
    }, label);
  }

  /**
   * Execute Image + Prompt Multimodal Generation
   */
  async generateWithImage(
    prompt: string,
    imageBase64: string,
    mimeType: string,
    label = 'generateWithImage',
    timeoutMs = 20000
  ): Promise<string> {
    return this.withRetry(async (model) => {
      const imagePart: Part = {
        inlineData: { data: imageBase64, mimeType }
      };

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Gemini Vision request timed out after ${timeoutMs}ms`)), timeoutMs)
      );

      const apiPromise = (async () => {
        const result = await model.generateContent([prompt, imagePart]);
        return result.response.text().trim();
      })();

      return Promise.race([apiPromise, timeoutPromise]);
    }, label);
  }

  /**
   * Stream Generation for Chat Copilot
   */
  async generateStream(
    prompt: string,
    onChunk: (chunkText: string) => void,
    label = 'generateStream'
  ): Promise<string> {
    return this.withRetry(async (model) => {
      const result = await model.generateContentStream(prompt);
      let fullText = '';
      for await (const chunk of result.stream) {
        const text = chunk.text();
        fullText += text;
        onChunk(text);
      }
      return fullText;
    }, label);
  }

  public getActiveModelName(): string {
    return this.activeModelName;
  }
}

export const unifiedGeminiClient = UnifiedGeminiClient.getInstance();

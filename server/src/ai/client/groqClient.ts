import OpenAI from 'openai';

export class UnifiedGroqClient {
  private client: OpenAI | null = null;
  private defaultTextModel: string = 'qwen/qwen3.6-27b';
  private defaultVisionModel: string = 'llama-3.2-11b-vision-preview';
  private static instance: UnifiedGroqClient;

  private constructor() {
    this.initAndValidateConfig();
  }

  public static getInstance(): UnifiedGroqClient {
    if (!UnifiedGroqClient.instance) {
      UnifiedGroqClient.instance = new UnifiedGroqClient();
    }
    return UnifiedGroqClient.instance;
  }

  public initAndValidateConfig() {
    const rawModel = (process.env.GROQ_MODEL || '').trim();
    const apiKey = (process.env.GROQ_API_KEY || '').trim();

    if (rawModel) {
      this.defaultTextModel = rawModel;
    }

    const keyPrefix = apiKey ? `${apiKey.slice(0, 8)}...****` : 'MISSING_KEY';
    console.log(`\n==================================================`);
    console.log(`⚡ [GroqClient] Groq OpenAI-Compatible AI Engine Initialized`);
    console.log(`   • Text Model    : "${this.defaultTextModel}"`);
    console.log(`   • Vision Model  : "${this.defaultVisionModel}"`);
    console.log(`   • API Endpoint  : https://api.groq.com/openai/v1`);
    console.log(`   • API Key Prefix: ${keyPrefix}`);
    console.log(`==================================================\n`);
  }

  private getClient(): OpenAI {
    const apiKey = (process.env.GROQ_API_KEY || '').trim();
    if (!apiKey) {
      const err = new Error('Groq API key is unconfigured. Set GROQ_API_KEY in server/.env.');
      (err as any).statusCode = 401;
      throw err;
    }
    if (!this.client) {
      this.client = new OpenAI({
        apiKey,
        baseURL: 'https://api.groq.com/openai/v1',
      });
    }
    return this.client;
  }

  /**
   * Execute Text Generation via Groq API
   */
  async generateText(prompt: string, label = 'GroqTextGen', timeoutMs = 15000): Promise<string> {
    const client = this.getClient();
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`Groq text request timed out after ${timeoutMs}ms`)), timeoutMs)
    );

    const apiPromise = (async () => {
      const completion = await client.chat.completions.create({
        model: this.defaultTextModel,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
      });
      const responseText = completion.choices[0]?.message?.content || '';
      return responseText.trim();
    })();

    return Promise.race([apiPromise, timeoutPromise]);
  }

  /**
   * Execute Vision / Image Multimodal Generation via Groq API
   */
  async generateWithImage(
    prompt: string,
    imageBase64: string,
    mimeType: string,
    label = 'GroqVisionOCR',
    timeoutMs = 20000
  ): Promise<string> {
    const client = this.getClient();
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`Groq Vision request timed out after ${timeoutMs}ms`)), timeoutMs)
    );

    const apiPromise = (async () => {
      const dataUrl = imageBase64.startsWith('data:')
        ? imageBase64
        : `data:${mimeType};base64,${imageBase64}`;

      const completion = await client.chat.completions.create({
        model: this.defaultVisionModel,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              { type: 'image_url', image_url: { url: dataUrl } },
            ],
          },
        ],
        temperature: 0.1,
      });

      const responseText = completion.choices[0]?.message?.content || '';
      return responseText.trim();
    })();

    return Promise.race([apiPromise, timeoutPromise]);
  }

  /**
   * Execute Streaming Text Generation via Groq API
   */
  async generateStream(
    prompt: string,
    onChunk: (chunkText: string) => void,
    label = 'GroqStream'
  ): Promise<string> {
    const client = this.getClient();
    const stream = await client.chat.completions.create({
      model: this.defaultTextModel,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      stream: true,
    });

    let fullText = '';
    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || '';
      if (text) {
        fullText += text;
        onChunk(text);
      }
    }

    return fullText.trim();
  }

  public getModelName(): string {
    return this.defaultTextModel;
  }

  public getVisionModelName(): string {
    return this.defaultVisionModel;
  }
}

export const unifiedGroqClient = UnifiedGroqClient.getInstance();

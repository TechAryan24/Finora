import { unifiedAIClient } from './unifiedAIClient';

export class GeminiCopilotClient {
  /**
   * Stream response text chunk by chunk with automatic Groq fallback.
   */
  static async generateStream(
    prompt: string,
    onChunk: (chunkText: string) => void
  ): Promise<string> {
    return unifiedAIClient.generateStream(prompt, onChunk, 'CopilotChatStream');
  }

  /**
   * Non-streaming text generation fallback with automatic Groq fallback.
   */
  static async generateText(prompt: string): Promise<string> {
    return unifiedAIClient.generateText(prompt, 'CopilotTextGen');
  }
}

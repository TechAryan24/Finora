import { unifiedGeminiClient } from './geminiClient';

export class GeminiCopilotClient {
  /**
   * Stream response text chunk by chunk.
   */
  static async generateStream(
    prompt: string,
    onChunk: (chunkText: string) => void
  ): Promise<string> {
    return unifiedGeminiClient.generateStream(prompt, onChunk, 'CopilotChatStream');
  }

  /**
   * Non-streaming text generation fallback.
   */
  static async generateText(prompt: string): Promise<string> {
    return unifiedGeminiClient.generateText(prompt, 'CopilotTextGen');
  }
}

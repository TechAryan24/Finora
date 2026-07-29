import { apiClient } from './apiClient';
import { supabase } from '@/lib/supabase';

export interface CopilotMessage {
  id: string | number;
  sender: 'user' | 'copilot';
  text: string;
  time: string;
  insights?: string[];
  toolCalls?: string[];
  feedback?: number;
  chartData?: {
    type: 'bar' | 'pie';
    title: string;
    items: Array<{ name: string; value: number }>;
  };
}

export interface ConversationSession {
  id: string;
  title: string;
  summary?: string;
  updatedAt: string;
  messages?: any[];
}

export class CopilotService {
  /**
   * SSE Streaming Chat Handler using Fetch + ReadableStream reader
   */
  static async streamChatMessage(params: {
    message: string;
    conversationId?: string;
    receiptBase64?: string;
    receiptMimeType?: string;
    onIntent?: (intent: string) => void;
    onToolStart?: (toolName: string) => void;
    onToolEnd?: (toolName: string) => void;
    onChunk: (chunk: string) => void;
    onDone: (data: { conversationId: string; messageId: string; insights: string[] }) => void;
    onError: (errMessage: string) => void;
  }) {
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;

    const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${API_BASE_URL}/copilot/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: params.message,
          conversationId: params.conversationId,
          receiptBase64: params.receiptBase64,
          receiptMimeType: params.receiptMimeType
        })
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.message || `Server responded with ${response.status}`);
      }

      if (!response.body) {
        throw new Error('ReadableStream not supported by browser environment.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || ''; // Keep incomplete line chunk

        for (const line of lines) {
          const eventMatch = line.match(/^event:\s*(.+)$/m);
          const dataMatch = line.match(/^data:\s*(.+)$/m);

          if (eventMatch && dataMatch) {
            const event = eventMatch[1].trim();
            try {
              const data = JSON.parse(dataMatch[1].trim());

              if (event === 'intent' && params.onIntent) params.onIntent(data.intent);
              if (event === 'tool_start' && params.onToolStart) params.onToolStart(data.toolName);
              if (event === 'tool_end' && params.onToolEnd) params.onToolEnd(data.toolName);
              if (event === 'chunk') params.onChunk(data.text);
              if (event === 'done') params.onDone(data);
              if (event === 'error') params.onError(data.message);
            } catch (pErr) {
              console.warn('[CopilotService] Error parsing SSE payload:', pErr);
            }
          }
        }
      }
    } catch (err: any) {
      console.error('[CopilotService] Stream connection error:', err);
      params.onError(err.message || 'Connection failed.');
    }
  }

  /**
   * Fetch conversation sessions history
   */
  static async getConversations(): Promise<ConversationSession[]> {
    const res = await apiClient.get('/copilot/conversations');
    return res.data.conversations || [];
  }

  /**
   * Fetch detailed conversation session with all messages
   */
  static async getConversationById(id: string): Promise<ConversationSession | null> {
    const res = await apiClient.get(`/copilot/conversations/${id}`);
    return res.data.conversation || null;
  }

  /**
   * Delete / archive a conversation session
   */
  static async deleteConversation(id: string) {
    const res = await apiClient.delete(`/copilot/conversations/${id}`);
    return res.data;
  }

  /**
   * Rate message response (1 or -1)
   */
  static async sendFeedback(messageId: string, feedback: number, reason?: string) {
    const res = await apiClient.post(`/copilot/messages/${messageId}/feedback`, { feedback, reason });
    return res.data;
  }
}

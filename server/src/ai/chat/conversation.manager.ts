import { prisma } from '../../prisma/client';
import { geminiService } from '../../services/gemini.service';

export class ConversationManager {
  /**
   * Get an existing conversation or create a new one for the user.
   */
  static async getOrCreateConversation(userId: string, conversationId?: string, initialTitle?: string) {
    if (conversationId) {
      const existing = await (prisma as any).conversation.findFirst({
        where: { id: conversationId, userId },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            take: 50
          }
        }
      });
      if (existing) return existing;
    }

    // Create new conversation
    return (prisma as any).conversation.create({
      data: {
        userId,
        title: initialTitle || 'New Financial Inquiry'
      },
      include: {
        messages: true
      }
    });
  }

  /**
   * List all active conversations for user sorted by newest.
   */
  static async getUserConversations(userId: string) {
    return (prisma as any).conversation.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { content: true, createdAt: true, role: true }
        }
      }
    });
  }

  /**
   * Get single conversation with all its messages ordered chronologically.
   */
  static async getConversationById(userId: string, conversationId: string) {
    return (prisma as any).conversation.findFirst({
      where: { id: conversationId, userId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });
  }

  /**
   * Delete conversation permanently from database.
   */
  static async deleteConversation(userId: string, conversationId: string) {
    return (prisma as any).conversation.deleteMany({
      where: { id: conversationId, userId }
    });
  }

  /**
   * Append message to conversation history.
   */
  static async saveMessage(params: {
    conversationId: string;
    role: 'user' | 'assistant' | 'system' | 'tool';
    content: string;
    insights?: any;
    toolCalls?: any;
    toolResults?: any;
    tokensUsed?: number;
  }) {
    const message = await (prisma as any).message.create({
      data: {
        conversationId: params.conversationId,
        role: params.role,
        content: params.content,
        insights: params.insights || null,
        toolCalls: params.toolCalls || null,
        toolResults: params.toolResults || null,
        tokensUsed: params.tokensUsed || 0
      }
    });

    // Touch conversation updatedAt
    await (prisma as any).conversation.update({
      where: { id: params.conversationId },
      data: { updatedAt: new Date() }
    });

    // Auto-update conversation title if it's the first user message
    if (params.role === 'user') {
      const msgCount = await (prisma as any).message.count({
        where: { conversationId: params.conversationId }
      });
      if (msgCount <= 2) {
        const titleSnippet = params.content.slice(0, 32).trim() + (params.content.length > 32 ? '...' : '');
        await (prisma as any).conversation.update({
          where: { id: params.conversationId },
          data: { title: titleSnippet }
        });
      }
    }

    return message;
  }

  /**
   * Record user feedback (1 = thumbs up, -1 = thumbs down).
   */
  static async updateMessageFeedback(messageId: string, feedback: number, feedbackReason?: string) {
    return (prisma as any).message.update({
      where: { id: messageId },
      data: { feedback, feedbackReason }
    });
  }

  /**
   * Compress older messages into a summary if conversation length exceeds threshold.
   */
  static async compressContextIfNeeded(conversationId: string): Promise<string | undefined> {
    const messages = await (prisma as any).message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' }
    });

    if (messages.length <= 10) {
      const conversation = await (prisma as any).conversation.findUnique({
        where: { id: conversationId },
        select: { summary: true }
      });
      return conversation?.summary || undefined;
    }

    // Summarize older messages (excluding last 6)
    const olderMessages = messages.slice(0, messages.length - 6);
    const textToSummarize = olderMessages.map((m: any) => `${m.role.toUpperCase()}: ${m.content}`).join('\n');

    try {
      const summaryPrompt = `Summarize the following financial conversation briefly in 2-3 bullet points. Focus on key user questions, figures discussed, and decisions made:\n\n${textToSummarize}`;
      const summary = await geminiService.generateText(summaryPrompt, 'conversation compression');

      await (prisma as any).conversation.update({
        where: { id: conversationId },
        data: { summary }
      });

      return summary;
    } catch (err) {
      console.warn('[ConversationManager] Failed to compress context:', err);
      return undefined;
    }
  }
}

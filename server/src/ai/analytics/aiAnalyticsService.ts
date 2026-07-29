import { prisma } from '../../prisma/client';
import { ToolExecutionResult } from '../types/copilot.types';

export class AIAnalyticsService {
  /**
   * Log tool execution metrics to PostgreSQL.
   */
  static async logToolExecutions(userId: string, conversationId: string, messageId: string | null, toolResults: ToolExecutionResult[]) {
    for (const tool of toolResults) {
      try {
        await (prisma as any).aiToolLog.create({
          data: {
            userId,
            conversationId,
            messageId,
            toolName: tool.toolName,
            inputArgs: tool.inputArgs || {},
            outputResult: tool.result || {},
            durationMs: tool.durationMs,
            status: tool.status,
            error: tool.error || null
          }
        });
      } catch (err) {
        console.warn(`[AIAnalyticsService] Failed to log tool execution ${tool.toolName}:`, err);
      }
    }
  }

  /**
   * Log token usage & response latency telemetry.
   */
  static async logAnalytics(params: {
    userId: string;
    conversationId?: string;
    messageId?: string;
    intent?: string;
    promptTokens: number;
    completionTokens: number;
    latencyMs: number;
  }) {
    try {
      const totalTokens = params.promptTokens + params.completionTokens;
      // Estimate cost (~$0.0001 per 1k tokens for flash models)
      const costEstimate = Number(((totalTokens / 1000) * 0.0001).toFixed(6));

      await (prisma as any).aiAnalytics.create({
        data: {
          userId: params.userId,
          conversationId: params.conversationId || null,
          messageId: params.messageId || null,
          intent: params.intent || null,
          promptTokens: params.promptTokens,
          completionTokens: params.completionTokens,
          totalTokens,
          latencyMs: params.latencyMs,
          costEstimate
        }
      });
    } catch (err) {
      console.warn('[AIAnalyticsService] Failed to log analytics:', err);
    }
  }
}

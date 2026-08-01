import { Request, Response } from 'express';
import { prisma } from '../../prisma/client';
import { ConversationManager } from '../chat/conversation.manager';
import { IntentDetector } from '../planner/intentDetector';
import { ToolPlanner } from '../planner/toolPlanner';
import { ToolRegistry } from '../tools/registry';
import { RAGEngine } from '../retrieval/ragEngine';
import { ContextBuilder } from '../context/contextBuilder';
import { PromptBuilder } from '../prompts/promptBuilder';
import { GeminiCopilotClient } from '../client/geminiCopilotClient';
import { ResponseValidator } from '../validator/responseValidator';
import { AIAnalyticsService } from '../analytics/aiAnalyticsService';
import { ToolExecutionResult } from '../types/copilot.types';

export class CopilotController {
  /**
   * Main SSE Chat Stream Endpoint
   */
  static async streamChat(req: Request, res: Response) {
    const startTime = Date.now();
    const userId = req.user!.id;
    const { message, conversationId, receiptBase64, receiptMimeType } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Validation Error', message: 'Message query string is required.' });
    }

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendSSE = (event: string, data: any) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      // Check user preference for AI Copilot
      const userPref = await prisma.userPreference.findUnique({ where: { userId } });
      if (userPref && userPref.enableCopilot === false) {
        sendSSE('error', {
          error: 'AI Copilot Disabled',
          message: 'AI Copilot is currently disabled in your AI settings. Enable it in Settings to chat with your copilot.'
        });
        res.end();
        return;
      }
      // 1. Conversation Manager: Load or Create Session
      const conversation = await ConversationManager.getOrCreateConversation(userId, conversationId);
      const activeConvId = conversation.id;

      // Save user message
      await ConversationManager.saveMessage({
        conversationId: activeConvId,
        role: 'user',
        content: message.trim()
      });

      // 2. Intent Detection
      const hasReceipt = !!receiptBase64;
      const intent = await IntentDetector.detectIntent(message, hasReceipt);
      sendSSE('intent', { intent });

      // 3. Tool Planner & Context Assembly
      const plannedTools = ToolPlanner.planTools(intent, message, hasReceipt);
      const toolResults: ToolExecutionResult[] = [];

      const toolCtx = {
        userId,
        currency: req.user!.currency || '₹',
        timeZone: req.user!.timeZone || 'IST',
        conversationId: activeConvId
      };

      for (const t of plannedTools) {
        sendSSE('tool_start', { toolName: t.name });
        let args = t.args;

        if (t.name === 'receiptOCR' && receiptBase64) {
          args = { imageBase64: receiptBase64, mimeType: receiptMimeType || 'image/jpeg' };
        }

        const result = await ToolRegistry.executeTool(t.name, args, toolCtx);
        toolResults.push(result);
        sendSSE('tool_end', { toolName: t.name, status: result.status });
      }

      // 4. Context Builder & Dynamic Prompt
      const conversationSummary = await ConversationManager.compressContextIfNeeded(activeConvId);
      const userContext = await ContextBuilder.buildUserContext(userId, conversationSummary);

      const prompt = PromptBuilder.buildPrompt({
        userQuery: message,
        userContext,
        toolResults,
        historyMessages: (conversation.messages || []).slice(-6).map((m: any) => ({ role: m.role, content: m.content }))
      });

      // 5. Stream Generation from Gemini AI with thinking block filter
      let fullGeneratedText = '';
      let isThinking = false;
      let streamBuffer = '';

      await GeminiCopilotClient.generateStream(prompt, (chunkText) => {
        fullGeneratedText += chunkText;
        streamBuffer += chunkText;

        if (streamBuffer.toLowerCase().includes('<think>') && !streamBuffer.toLowerCase().includes('</think>')) {
          isThinking = true;
          return;
        }

        if (isThinking && streamBuffer.toLowerCase().includes('</think>')) {
          isThinking = false;
          const endIdx = streamBuffer.toLowerCase().indexOf('</think>');
          const cleanChunk = streamBuffer.substring(endIdx + 8).trim();
          streamBuffer = '';
          if (cleanChunk) {
            sendSSE('chunk', { text: cleanChunk });
          }
          return;
        }

        if (!isThinking) {
          const textToSend = streamBuffer;
          streamBuffer = '';
          if (textToSend) {
            sendSSE('chunk', { text: textToSend });
          }
        }
      });

      // 6. Response Validation & Key Insight Extraction
      const validation = ResponseValidator.validateResponse(fullGeneratedText, toolResults, userContext.user.currency);

      // Save assistant response message in DB
      const assistantMessage = await ConversationManager.saveMessage({
        conversationId: activeConvId,
        role: 'assistant',
        content: validation.validatedText,
        insights: validation.insights,
        toolCalls: plannedTools.map(t => t.name),
        toolResults: toolResults.map(t => ({ tool: t.toolName, status: t.status })),
        tokensUsed: Math.round(prompt.length / 4 + fullGeneratedText.length / 4)
      });

      // 7. Telemetry & Analytics Logging
      const latencyMs = Date.now() - startTime;
      await AIAnalyticsService.logToolExecutions(userId, activeConvId, assistantMessage.id, toolResults);
      await AIAnalyticsService.logAnalytics({
        userId,
        conversationId: activeConvId,
        messageId: assistantMessage.id,
        intent,
        promptTokens: Math.round(prompt.length / 4),
        completionTokens: Math.round(fullGeneratedText.length / 4),
        latencyMs
      });

      sendSSE('done', {
        conversationId: activeConvId,
        messageId: assistantMessage.id,
        insights: validation.insights,
        latencyMs
      });

      res.end();
    } catch (err: any) {
      console.error('[CopilotController] Full stream execution error:', err);
      sendSSE('error', { message: 'I encountered a temporary service delay while processing your request. Please try asking again in a moment.' });
      res.end();
    }
  }

  /**
   * List all active conversations for current user
   */
  static async getConversations(req: Request, res: Response) {
    try {
      const conversations = await ConversationManager.getUserConversations(req.user!.id);
      return res.json({ conversations });
    } catch (err: any) {
      return res.status(500).json({ error: 'Server Error', message: err.message });
    }
  }

  /**
   * Get single conversation details with all messages
   */
  static async getConversationById(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const conversation = await ConversationManager.getConversationById(req.user!.id, id);
      if (!conversation) {
        return res.status(404).json({ error: 'Not Found', message: 'Conversation not found.' });
      }
      return res.json({ success: true, conversation });
    } catch (err: any) {
      return res.status(500).json({ error: 'Server Error', message: err.message });
    }
  }

  /**
   * Archive/Delete conversation
   */
  static async deleteConversation(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      await ConversationManager.deleteConversation(req.user!.id, id);
      return res.json({ success: true, message: 'Conversation deleted.' });
    } catch (err: any) {
      return res.status(500).json({ error: 'Server Error', message: err.message });
    }
  }

  /**
   * Message feedback (thumbs up / thumbs down)
   */
  static async feedbackMessage(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const { feedback, reason } = req.body;
      await ConversationManager.updateMessageFeedback(id, Number(feedback), reason);
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ error: 'Server Error', message: err.message });
    }
  }
}

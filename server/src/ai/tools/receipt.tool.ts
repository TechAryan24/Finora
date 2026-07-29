import { geminiService } from '../../services/gemini.service';
import { ToolDefinition, ToolExecutionContext } from '../types/copilot.types';
import { receiptService } from '../../services/receipt.service';

export const receiptOCRTool: ToolDefinition = {
  name: 'receiptOCR',
  description: 'Process an uploaded receipt image using vision OCR to extract merchant, total, line items, tax, and date.',
  parameters: {
    type: 'object',
    properties: {
      imageBase64: { type: 'string', description: 'Base64 encoded receipt image string' },
      mimeType: { type: 'string', description: 'MIME type e.g. image/jpeg, image/png' }
    },
    required: ['imageBase64']
  },
  execute: async (args: any, ctx: ToolExecutionContext) => {
    const mimeType = args.mimeType || 'image/jpeg';
    
    // Call existing receiptService analyzeReceipt pipeline
    const scanResult = await receiptService.analyzeReceipt(
      ctx.userId,
      args.imageBase64,
      mimeType
    );

    return {
      merchant: scanResult.merchant || 'Unknown Merchant',
      total: scanResult.total || 0,
      currency: scanResult.currency || ctx.currency,
      date: scanResult.date || new Date().toISOString().split('T')[0],
      category: scanResult.suggestedCategory || 'General',
      confidence: scanResult.confidenceScore || 90,
      items: scanResult.items || []
    };
  }
};

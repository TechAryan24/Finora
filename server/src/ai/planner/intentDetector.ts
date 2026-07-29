import { UserIntent } from '../types/copilot.types';
import { geminiService } from '../../services/gemini.service';

export class IntentDetector {
  /**
   * Fast rule-based + Gemini fallback intent classifier.
   */
  static async detectIntent(query: string, hasReceiptAttachment: boolean = false): Promise<UserIntent> {
    if (hasReceiptAttachment) {
      return 'RECEIPT_ANALYSIS';
    }

    const q = query.toLowerCase();

    // Fast heuristic matchers for common patterns
    if (q.includes('health score') || q.includes('financial health') || q.includes('financial score') || q.includes('why did my score')) {
      return 'FINANCIAL_HEALTH';
    }
    if (q.includes('spend') || q.includes('spent') || q.includes('expense') || q.includes('spending')) {
      if (q.includes('compare') || q.includes('versus') || q.includes('vs') || q.includes('last month')) {
        return 'COMPARISON';
      }
      return 'SPENDING_ANALYSIS';
    }
    if (q.includes('budget') || q.includes('create grocery') || q.includes('set budget') || q.includes('limit')) {
      return 'BUDGET_QUERY';
    }
    if (q.includes('predict') || q.includes('forecast') || q.includes('next month') || q.includes('future expense')) {
      return 'FORECAST';
    }
    if (q.includes('goal') || q.includes('save') || q.includes('vacation') || q.includes('emergency fund') || q.includes('savings')) {
      return 'SAVINGS_GOAL';
    }
    if (q.includes('report') || q.includes('summary') || q.includes('monthly overview') || q.includes('statement')) {
      return 'REPORT_GEN';
    }
    if (q.includes('search') || q.includes('find') || q.includes('amazon') || q.includes('uber') || q.includes('show all')) {
      return 'TRANSACTION_SEARCH';
    }

    // AI Intent Classifier via Gemini if fast matching is ambiguous
    try {
      const prompt = `Classify the user intent for this financial assistant query into EXACTLY ONE of these categories:
- SPENDING_ANALYSIS
- BUDGET_QUERY
- TRANSACTION_SEARCH
- RECEIPT_ANALYSIS
- FINANCIAL_HEALTH
- SAVINGS_GOAL
- FORECAST
- REPORT_GEN
- COMPARISON
- GENERAL_ADVICE

User Query: "${query}"

Respond with ONLY the exact category string in uppercase, nothing else.`;

      const responseText = await geminiService.generateText(prompt, 'intent detection');
      const cleaned = responseText.trim().toUpperCase() as UserIntent;

      const validIntents: UserIntent[] = [
        'SPENDING_ANALYSIS', 'BUDGET_QUERY', 'TRANSACTION_SEARCH',
        'RECEIPT_ANALYSIS', 'FINANCIAL_HEALTH', 'SAVINGS_GOAL',
        'FORECAST', 'REPORT_GEN', 'COMPARISON', 'GENERAL_ADVICE'
      ];

      if (validIntents.includes(cleaned)) {
        return cleaned;
      }
    } catch (err) {
      console.warn('[IntentDetector] AI intent detection fallback to GENERAL_ADVICE:', err);
    }

    return 'GENERAL_ADVICE';
  }
}

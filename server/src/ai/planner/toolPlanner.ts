import { UserIntent, ToolCallRequest } from '../types/copilot.types';

export class ToolPlanner {
  /**
   * Determine candidate tool calls based on user intent and question parsing.
   */
  static planTools(intent: UserIntent, query: string, hasReceipt: boolean = false): ToolCallRequest[] {
    const q = query.toLowerCase();
    const tools: ToolCallRequest[] = [];

    if (hasReceipt) {
      tools.push({ name: 'receiptOCR', args: {} });
      return tools;
    }

    switch (intent) {
      case 'SPENDING_ANALYSIS':
        tools.push({ name: 'getExpenseSummary', args: {} });
        tools.push({ name: 'getTransactions', args: { limit: 10, type: 'EXPENSE' } });
        break;

      case 'BUDGET_QUERY':
        if (q.includes('create') || q.includes('make') || q.includes('set')) {
          tools.push({ name: 'getExpenseSummary', args: {} });
          tools.push({ name: 'getBudgets', args: {} });
        } else {
          tools.push({ name: 'getBudgets', args: {} });
        }
        break;

      case 'TRANSACTION_SEARCH':
        // Extract possible merchant keyword
        const words = query.split(' ').filter(w => w.length > 3 && !['show', 'find', 'all', 'the', 'my', 'purchases', 'transactions'].includes(w.toLowerCase()));
        const searchKeyword = words.length > 0 ? words[0] : query;
        tools.push({ name: 'searchTransactions', args: { query: searchKeyword } });
        tools.push({ name: 'searchMerchant', args: { merchantName: searchKeyword } });
        break;

      case 'FINANCIAL_HEALTH':
        tools.push({ name: 'getFinancialHealth', args: {} });
        tools.push({ name: 'getSavings', args: {} });
        break;

      case 'SAVINGS_GOAL':
        tools.push({ name: 'getSavings', args: {} });
        tools.push({ name: 'getGoals', args: {} });
        break;

      case 'FORECAST':
        tools.push({ name: 'predictExpenses', args: {} });
        tools.push({ name: 'getRecurringPayments', args: {} });
        break;

      case 'COMPARISON':
        tools.push({ name: 'compareMonths', args: {} });
        tools.push({ name: 'compareCategories', args: {} });
        break;

      case 'REPORT_GEN':
        tools.push({ name: 'generateFinancialReport', args: {} });
        tools.push({ name: 'generateMonthlyInsights', args: {} });
        break;

      case 'RECEIPT_ANALYSIS':
        tools.push({ name: 'receiptOCR', args: {} });
        break;

      case 'GENERAL_ADVICE':
      default:
        tools.push({ name: 'getExpenseSummary', args: {} });
        tools.push({ name: 'getSavings', args: {} });
        break;
    }

    return tools;
  }
}

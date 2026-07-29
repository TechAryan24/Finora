import { ToolDefinition, ToolExecutionContext, ToolExecutionResult } from '../types/copilot.types';
import { getTransactionsTool, searchTransactionsTool, getExpenseSummaryTool, getIncomeSummaryTool, searchMerchantTool } from './transactions.tool';
import { getBudgetsTool, createBudgetTool, updateBudgetTool, compareCategoriesTool } from './budgets.tool';
import { getSavingsTool, getGoalsTool, createGoalTool, updateGoalTool } from './goals.tool';
import { getFinancialHealthTool } from './health.tool';
import { compareMonthsTool, predictExpensesTool, detectAnomaliesTool, getRecurringPaymentsTool, getInvestmentsTool } from './analytics.tool';
import { generateFinancialReportTool, generateMonthlyInsightsTool } from './reports.tool';
import { receiptOCRTool } from './receipt.tool';

export const ALL_TOOLS: Record<string, ToolDefinition> = {
  getTransactions: getTransactionsTool,
  searchTransactions: searchTransactionsTool,
  getExpenseSummary: getExpenseSummaryTool,
  getIncomeSummary: getIncomeSummaryTool,
  searchMerchant: searchMerchantTool,
  getBudgets: getBudgetsTool,
  createBudget: createBudgetTool,
  updateBudget: updateBudgetTool,
  compareCategories: compareCategoriesTool,
  getSavings: getSavingsTool,
  getGoals: getGoalsTool,
  createGoal: createGoalTool,
  updateGoal: updateGoalTool,
  getFinancialHealth: getFinancialHealthTool,
  compareMonths: compareMonthsTool,
  predictExpenses: predictExpensesTool,
  detectAnomalies: detectAnomaliesTool,
  getRecurringPayments: getRecurringPaymentsTool,
  getInvestments: getInvestmentsTool,
  generateFinancialReport: generateFinancialReportTool,
  generateMonthlyInsights: generateMonthlyInsightsTool,
  receiptOCR: receiptOCRTool
};

export class ToolRegistry {
  static getTool(name: string): ToolDefinition | undefined {
    return ALL_TOOLS[name];
  }

  static getAllToolsList(): ToolDefinition[] {
    return Object.values(ALL_TOOLS);
  }

  /**
   * Convert tools to Gemini functionDeclarations format
   */
  static getGeminiFunctionDeclarations() {
    return Object.values(ALL_TOOLS).map(tool => ({
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters
    }));
  }

  /**
   * Execute a tool by name with error boundary and performance timing
   */
  static async executeTool(
    name: string,
    args: Record<string, any>,
    ctx: ToolExecutionContext
  ): Promise<ToolExecutionResult> {
    const startTime = Date.now();
    const tool = ALL_TOOLS[name];

    if (!tool) {
      return {
        toolName: name,
        inputArgs: args,
        result: null,
        durationMs: Date.now() - startTime,
        status: 'FAILED',
        error: `Tool "${name}" is not registered in ToolRegistry.`
      };
    }

    try {
      const result = await tool.execute(args, ctx);
      const durationMs = Date.now() - startTime;

      return {
        toolName: name,
        inputArgs: args,
        result,
        durationMs,
        status: 'SUCCESS'
      };
    } catch (err: any) {
      const durationMs = Date.now() - startTime;
      console.error(`[ToolRegistry] Error executing tool "${name}":`, err);

      return {
        toolName: name,
        inputArgs: args,
        result: null,
        durationMs,
        status: 'FAILED',
        error: err.message || 'Tool execution failed'
      };
    }
  }
}

export type UserIntent =
  | "SPENDING_ANALYSIS"
  | "BUDGET_QUERY"
  | "TRANSACTION_SEARCH"
  | "RECEIPT_ANALYSIS"
  | "FINANCIAL_HEALTH"
  | "SAVINGS_GOAL"
  | "FORECAST"
  | "REPORT_GEN"
  | "COMPARISON"
  | "GENERAL_ADVICE";

export interface ToolExecutionContext {
  userId: string;
  currency: string;
  timeZone: string;
  conversationId?: string;
  messageId?: string;
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, any>; // JSON Schema
  execute: (args: any, ctx: ToolExecutionContext) => Promise<any>;
}

export interface ToolCallRequest {
  name: string;
  args: Record<string, any>;
}

export interface ToolExecutionResult {
  toolName: string;
  inputArgs: Record<string, any>;
  result: any;
  durationMs: number;
  status: "SUCCESS" | "FAILED";
  error?: string;
}

export interface UserContextSnapshot {
  user: {
    id: string;
    email: string;
    name: string | null;
    currency: string;
    aiResponseStyle?: string;
  };
  netWorth: number;
  totalBalance: number;
  accountSummaries: Array<{ id: string; name: string; type: string; balance: number }>;
  currentMonthBudget: {
    budgetName: string;
    totalLimit: number;
    totalSpent: number;
    remaining: number;
    categories: Array<{ category: string; limit: number; spent: number }>;
  } | null;
  latestHealthScore: {
    score: number;
    confidence: string;
    month: number;
    year: number;
  } | null;
  activeGoals: Array<{
    id: string;
    title: string;
    targetAmount: number;
    currentAmount: number;
    progressPercentage: number;
  }>;
  recentSpendingTrend: {
    currentMonthIncome: number;
    currentMonthExpense: number;
    savingsRate: number;
  };
  conversationSummary?: string;
}

export interface CopilotStreamMessagePayload {
  conversationId: string;
  message: string;
  receiptBase64?: string;
  receiptMimeType?: string;
}

export interface StreamEvent {
  event: "intent" | "plan" | "tool_start" | "tool_end" | "chunk" | "done" | "error";
  data: any;
}

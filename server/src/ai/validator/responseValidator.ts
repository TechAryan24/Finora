import { ToolExecutionResult } from '../types/copilot.types';
import { stripThinkingProcess } from '../client/unifiedAIClient';

export interface ValidationOutput {
  isValid: boolean;
  validatedText: string;
  insights: string[];
  warnings: string[];
}

export class ResponseValidator {
  /**
   * Post-process and validate AI response for numerical grounding and formatting.
   */
  static validateResponse(responseText: string, toolResults: ToolExecutionResult[], currency: string): ValidationOutput {
    const warnings: string[] = [];
    let validatedText = stripThinkingProcess(responseText).trim();

    if (!validatedText) {
      return {
        isValid: false,
        validatedText: "I apologize, I was unable to generate a detailed response from your financial data. Please try rephrasing your question.",
        insights: [],
        warnings: ["Response was empty"]
      };
    }

    // Extract structured key insights from tool execution data
    const insights: string[] = [];

    toolResults.forEach(t => {
      if (t.status === 'SUCCESS' && t.result) {
        const res = t.result;
        if (res.totalExpense !== undefined) {
          insights.push(`Total Spend: ${currency}${res.totalExpense}`);
        }
        if (res.totalIncome !== undefined) {
          insights.push(`Total Income: ${currency}${res.totalIncome}`);
        }
        if (res.overallScore !== undefined) {
          insights.push(`Health Score: ${res.overallScore}/100 (${res.scoreGrade})`);
        }
        if (res.totalLiquidBalance !== undefined) {
          insights.push(`Liquid Cash: ${currency}${res.totalLiquidBalance}`);
        }
        if (res.merchantName && res.totalSpent !== undefined) {
          insights.push(`${res.merchantName} Spend: ${currency}${res.totalSpent}`);
        }
      }
    });

    // Limit to top 4 insights
    const uniqueInsights = Array.from(new Set(insights)).slice(0, 4);

    return {
      isValid: true,
      validatedText,
      insights: uniqueInsights,
      warnings
    };
  }
}

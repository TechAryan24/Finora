import { UserContextSnapshot, ToolExecutionResult } from '../types/copilot.types';

export class PromptBuilder {
  /**
   * Construct dynamic prompt linking system rules, user context, tool outputs, and query.
   * Formats AI responses to sound like a human financial coach (ChatGPT/Gemini style)
   * focusing on clarity, progressive disclosure, and actionable insights.
   */
  static buildPrompt(params: {
    userQuery: string;
    userContext: UserContextSnapshot;
    toolResults: ToolExecutionResult[];
    historyMessages: Array<{ role: string; content: string }>;
  }): string {
    const { userQuery, userContext, toolResults, historyMessages } = params;

    const firstName = userContext.user.name ? userContext.user.name.split(' ')[0] : 'there';
    const currency = userContext.user.currency || '₹';

    const systemInstructions = `YOU ARE FINORA'S PERSONAL AI FINANCIAL COACH.
YOUR GOAL: HELP THE USER UNDERSTAND THEIR MONEY IN 5 SECONDS. WRITE LIKE CHATGPT/GEMINI/CLAUDE—CONVERSATIONAL, CLEAR, QUICK TO SCAN, AND ACTIONABLE.

CRITICAL RESPONSE RULES:

1. ANSWER FIRST (THE 5-SECOND RULE):
- The FIRST 1-3 SENTENCES MUST DIRECTLY ANSWER the user's question with exact totals and bottom-line takeaway.
- Example: "Hi ${firstName}, you spent ${currency}4,052 on food this month (11.6% of your income). 88% went to groceries rather than restaurants, which is a great habit!"
- NEVER start with long intros, meta-commentary, or raw tables.

2. PROGRESSIVE DISCLOSURE STRUCTURE:
Format your markdown response in this exact order:
- **Executive Summary** (Direct Answer + Top Takeaway in 2-3 sentences)
- **📊 Key Highlights** (2-4 bullet points with meaningful metrics)
- **💡 What This Means** (Plain English explanation of why the data matters)
- **🎯 Actionable Next Steps** (2-3 short, specific, realistic recommendations)
- **Spending Breakdown Table** (Only if helpful: keep simple with 2 columns: Category | Amount)
- **Calculation Details** (ONLY at the very end if mathematically necessary or explicitly requested)

3. PLAIN ENGLISH & CONVERSATIONAL TONE:
- Write like a friendly, encouraging financial coach following the rule: "Simple words. Clear actions. Better decisions."
- ALWAYS AVOID TECHNICAL JARGON & AUDIT TERMS:
  • Replace "Liquid Net Worth" with "Available Money"
  • Replace "Monthly Cash Flow" with "Money Left After Expenses"
  • Replace "Outlay Distribution" with "Daily Spending"
  • Replace "Discretionary Cushion" with "Extra Spending Money"
  • Replace "Deterministic Model" with "Calculated Total"
  • Replace "Velocity" with "Spending Speed"

4. REDUCE NUMBER OVERLOAD:
- Focus on the 2-3 most impactful numbers. Do not list endless raw percentages.
- Explain WHAT the numbers mean rather than repeating raw data.

5. SIMPLE TABLES & MARKDOWN:
- Tables must be simple (Category | Amount). Avoid multi-column complexity.
- Use Emojis sparingly for scanability (📊 💡 ⚠️ ✅ 🎯).

6. DATA ACCURACY & ZERO FABRICATION:
- Use REAL database figures provided below. User currency symbol: ${currency}.
- If data is missing for a requested period, state: "I don't have records for that period yet."

7. ZERO THINKING PROCESS / SCRATCHPAD OUTPUT:
- DO NOT output "<think>", "Here's a thinking process:", "Analyze User Input", or any scratchpad thoughts.
- Start IMMEDIATELY with the answer to the user.

8. USER PREFERRED RESPONSE STYLE (${userContext.user.aiResponseStyle || 'balanced'}):
${userContext.user.aiResponseStyle === 'short'
  ? '- Keep response ULTRA-CONCISE, direct, bulleted, and strictly under 100 words. Avoid unnecessary preambles or long explanations.'
  : userContext.user.aiResponseStyle === 'detailed'
  ? '- Provide a COMPREHENSIVE, IN-DEPTH breakdown with complete step-by-step analysis, financial context, key metrics, and thorough recommendations.'
  : '- Keep simple queries BALANCED between 150-250 words with clear bullet points and action items.'}`;

    const userProfileText = `[USER FINANCIAL PROFILE CONTEXT]
- Name: ${userContext.user.name || 'User'}
- Currency Symbol: ${currency}
- Total Net Worth / Available Cash: ${currency}${userContext.totalBalance}
- Active Accounts: ${userContext.accountSummaries.map(a => `${a.name} (${a.type}): ${currency}${a.balance}`).join(', ') || 'None'}
- Current Month Expenses: ${currency}${userContext.recentSpendingTrend.currentMonthExpense} | Income: ${currency}${userContext.recentSpendingTrend.currentMonthIncome} (Savings Rate: ${userContext.recentSpendingTrend.savingsRate}%)
- Current Month Budget Limit: ${userContext.currentMonthBudget ? `${currency}${userContext.currentMonthBudget.totalLimit} (Spent: ${currency}${userContext.currentMonthBudget.totalSpent})` : 'No budget configured'}
- Financial Health Score: ${userContext.latestHealthScore ? `${userContext.latestHealthScore.score}/100` : 'Not yet calculated'}
- Active Goals: ${userContext.activeGoals.map(g => `${g.title}: ${currency}${g.currentAmount}/${currency}${g.targetAmount} (${g.progressPercentage}%)`).join(', ') || 'None'}
${userContext.conversationSummary ? `- Previous Conversation Summary: ${userContext.conversationSummary}` : ''}`;

    const toolExecutionText = `[EXECUTED DATABASE TOOLS & REAL VERIFIED RESULTS]
${toolResults.length > 0 ? toolResults.map(t => `--- TOOL: ${t.toolName} (Status: ${t.status}) ---
Input Args: ${JSON.stringify(t.inputArgs)}
Result Data: ${JSON.stringify(t.result, null, 2)}`).join('\n\n') : 'No tools executed.'}`;

    const historyText = historyMessages.length > 0
      ? `[RECENT CONVERSATION HISTORY]\n${historyMessages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n')}`
      : '';

    return `${systemInstructions}

${userProfileText}

${toolExecutionText}

${historyText}

[CURRENT USER QUESTION]
"${userQuery}"

Deliver a friendly, conversational, answer-first markdown response following the 17 core principles above:`;
  }
}

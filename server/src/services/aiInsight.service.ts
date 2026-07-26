import { GoogleGenerativeAI } from '@google/generative-ai';
import { RuleOutput } from './ruleEngine.service';
import { CategoryBudgetInfo } from './financialAnalytics.service';

export interface AIHomeFeedResponse {
  hero: {
    greeting: string;
    userFirstName: string;
    status: 'GOOD' | 'FAIR' | 'ATTENTION';
    statusHeadline: string;
    statusSubtext: string;
  };
  todayFocus: {
    id: string;
    title: string;
    description: string;
    potentialSavings?: number;
    actionText: string;
    actionType: 'REDUCE_DINING' | 'SET_BUDGET' | 'CANCEL_SUBSCRIPTION' | 'REVIEW_BILL';
    category?: string;
  };
  feed: Array<{
    id: string;
    type: 'WARNING' | 'ACHIEVEMENT' | 'TREND' | 'REMINDER' | 'INFO';
    iconName: 'food' | 'salary' | 'goal' | 'bill' | 'shopping' | 'sparkles';
    headline: string;
    badgeText: string;
    timestamp: string;
    category: string;
    thisPeriodAmount: number;
    lastPeriodAmount: number;
    differenceAmount: number;
    topMerchant?: string;
    prediction: string;
    suggestion: string;
    actionButtons: Array<{
      label: string;
      actionKey: 'SHOW_TRANSACTIONS' | 'CREATE_BUDGET' | 'ASK_AI' | 'MARK_PAID';
    }>;
  }>;
  savingsGoal: {
    goalName: string;
    targetAmount: number;
    currentAmount: number;
    percentage: number;
    remainingAmount: number;
    targetMonth: string;
  };
  coach: {
    insightText: string;
    biggestOpportunity: string;
    suggestedPrompts: string[];
  };
}

export class AIInsightService {
  /**
   * Generate Structured Financial Home Feed Object using Google Gemini Generative AI
   * with automatic fallback to deterministic Rule Synthesis Engine.
   */
  async generateHomeFeed(
    userName: string,
    rules: RuleOutput[],
    summary: {
      totalIncome: number;
      totalExpenses: number;
      netCashFlow: number;
      savingsRate: number;
      avgDailySpend: number;
    },
    budgets: CategoryBudgetInfo[]
  ): Promise<AIHomeFeedResponse> {
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

    // ── 1. Generative AI Engine Integration (Google Gemini) ─────────────────────
    if (apiKey && apiKey.trim() !== '' && apiKey !== 'your_gemini_api_key_here') {
      try {
        const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
        console.log(`[AIInsightService] Generating Home Feed via Google Gemini Generative AI (Model: ${modelName})...`);
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: modelName });

        const firstName = userName ? userName.split(' ')[0] : 'User';
        const prompt = `
You are Finora's AI Financial Coach and Home Feed Intelligence Engine powered by Generative AI.
Analyze the following user's real database financial metrics, cash flow, category budgets, and rule signals, then generate a personalized natural-language Home Feed JSON object.

User Name: ${userName}
Financial Overview:
- Total Income: ₹${summary.totalIncome}
- Total Expenses: ₹${summary.totalExpenses}
- Net Cash Flow: ₹${summary.netCashFlow}
- Savings Rate: ${summary.savingsRate}%
- Daily Average Spend: ₹${summary.avgDailySpend}

Detected Signals from Financial Analytics Engine:
${JSON.stringify(rules, null, 2)}

Category Budget Limits:
${JSON.stringify(budgets, null, 2)}

INSTRUCTIONS:
Generate a personalized, highly accurate financial intelligence home feed.
Return ONLY a valid raw JSON string matching the following JSON structure (do not wrap in markdown code blocks, return strictly raw JSON):
{
  "hero": {
    "greeting": "Good Morning 👋",
    "userFirstName": "${firstName}",
    "status": "GOOD" | "FAIR" | "ATTENTION",
    "statusHeadline": "Personalized AI status headline summarizing financial health",
    "statusSubtext": "Detailed explanation of net cash flow, savings rate, and focus area"
  },
  "todayFocus": {
    "id": "focus_1",
    "title": "Single highest-impact action recommendation for today",
    "description": "Clear actionable guidance",
    "potentialSavings": 1500,
    "actionText": "Take Action",
    "actionType": "REDUCE_DINING",
    "category": "Food & Dining"
  },
  "feed": [
    {
      "id": "feed_1",
      "type": "WARNING",
      "iconName": "food",
      "headline": "5-second readable headline",
      "badgeText": "Badge label",
      "timestamp": "Today",
      "category": "Food",
      "thisPeriodAmount": 8500,
      "lastPeriodAmount": 6200,
      "differenceAmount": 2300,
      "topMerchant": "Swiggy / Zomato",
      "prediction": "Forward looking spending prediction",
      "suggestion": "Actionable financial advice",
      "actionButtons": [
        { "label": "Show Transactions", "actionKey": "SHOW_TRANSACTIONS" },
        { "label": "Create Budget", "actionKey": "CREATE_BUDGET" },
        { "label": "Ask AI", "actionKey": "ASK_AI" }
      ]
    }
  ],
  "savingsGoal": {
    "goalName": "Monthly Savings Target",
    "targetAmount": 25000,
    "currentAmount": 12500,
    "percentage": 50,
    "remainingAmount": 12500,
    "targetMonth": "Current Period"
  },
  "coach": {
    "insightText": "Generative AI coaching paragraph with personalized behavioral observation",
    "biggestOpportunity": "Single biggest savings opportunity",
    "suggestedPrompts": [
      "Dynamic question prompt 1",
      "Dynamic question prompt 2",
      "Dynamic question prompt 3"
    ]
  }
}
`;

        const result = await model.generateContent(prompt);
        const rawText = result.response.text().trim();
        const jsonText = rawText.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(jsonText) as AIHomeFeedResponse;

        if (parsed && parsed.hero && parsed.todayFocus && Array.isArray(parsed.feed)) {
          return parsed;
        }
      } catch (err: any) {
        console.warn('[AIInsightService] Gemini Generative AI fallback to Rule Engine:', err.message || err);
      }
    }

    // ── 2. Fallback to Deterministic Intelligent Rule Synthesis Engine ──────────
    return this.generateFallbackHomeFeed(userName, rules, summary, budgets);
  }

  private generateFallbackHomeFeed(
    userName: string,
    rules: RuleOutput[],
    summary: {
      totalIncome: number;
      totalExpenses: number;
      netCashFlow: number;
      savingsRate: number;
      avgDailySpend: number;
    },
    budgets: CategoryBudgetInfo[]
  ): AIHomeFeedResponse {
    const firstName = userName ? userName.split(' ')[0] : 'User';

    let status: 'GOOD' | 'FAIR' | 'ATTENTION' = 'GOOD';
    if (summary.netCashFlow < 0 || summary.savingsRate < 10) {
      status = 'ATTENTION';
    } else if (summary.savingsRate < 20) {
      status = 'FAIR';
    }

    const hour = new Date().getHours();
    let greeting = 'Good Morning 👋';
    if (hour >= 12 && hour < 17) greeting = 'Good Afternoon 👋';
    else if (hour >= 17) greeting = 'Good Evening 👋';

    let statusHeadline = "You're doing well this period.";
    let statusSubtext = `Your net cash flow is +₹${summary.netCashFlow.toLocaleString()} with a ${summary.savingsRate}% savings rate.`;
    if (status === 'FAIR') {
      statusHeadline = 'Fair progress, but room to optimize.';
      statusSubtext = `Your savings rate is ${summary.savingsRate}%. Target 20%+ to build a strong emergency buffer.`;
    } else if (status === 'ATTENTION') {
      statusHeadline = 'Expenses exceed income this period.';
      statusSubtext = `Net cash flow is -₹${Math.abs(summary.netCashFlow).toLocaleString()}. Review discretionary food & shopping expenses.`;
    }

    const warningRule = rules.find((r) => r.type === 'WARNING' || r.type === 'REMINDER') || rules[0];
    const todayFocus = {
      id: warningRule ? warningRule.id : 'focus_default',
      title: warningRule ? warningRule.headline : 'Keep up your current spending habits.',
      description: warningRule ? warningRule.suggestion : "You're doing great keeping non-essential orders in check.",
      potentialSavings: warningRule && warningRule.differenceAmount > 0 ? Math.round(warningRule.differenceAmount * 0.5) : 1000,
      actionText: 'Take Action',
      actionType: 'REDUCE_DINING' as const,
      category: warningRule ? warningRule.category : 'General',
    };

    const feed = rules.slice(0, 5).map((r, idx) => {
      let iconName: 'food' | 'salary' | 'goal' | 'bill' | 'shopping' | 'sparkles' = 'sparkles';
      const catLower = r.category.toLowerCase();
      if (catLower.includes('food') || catLower.includes('dining')) iconName = 'food';
      else if (catLower.includes('salary') || catLower.includes('income')) iconName = 'salary';
      else if (catLower.includes('bill') || catLower.includes('credit')) iconName = 'bill';
      else if (catLower.includes('shopping')) iconName = 'shopping';

      return {
        id: r.id || `feed_${idx + 1}`,
        type: r.type,
        iconName,
        headline: r.headline,
        badgeText: r.badgeText,
        timestamp: idx === 0 ? 'Today' : idx === 1 ? 'Yesterday' : `${idx + 1} days ago`,
        category: r.category,
        thisPeriodAmount: r.thisPeriodAmount,
        lastPeriodAmount: r.lastPeriodAmount,
        differenceAmount: r.differenceAmount,
        topMerchant: r.topMerchant || 'Multiple Merchants',
        prediction: r.prediction,
        suggestion: r.suggestion,
        actionButtons: [
          { label: 'Show Transactions', actionKey: 'SHOW_TRANSACTIONS' as const },
          { label: 'Create Budget', actionKey: 'CREATE_BUDGET' as const },
          { label: 'Ask AI', actionKey: 'ASK_AI' as const },
        ],
      };
    });

    const totalBudgetCap = budgets.reduce((s, b) => s + b.limit, 0) || 25000;
    const currentSaved = Math.max(0, summary.netCashFlow);
    const goalPct = Math.min(100, Math.round((currentSaved / totalBudgetCap) * 100));

    const coach = {
      insightText: `Generative AI Insight: You've maintained a ${summary.savingsRate}% savings rate this period. Your primary opportunity is optimizing ${warningRule ? warningRule.category : 'discretionary'} spending to increase liquid reserves.`,
      biggestOpportunity: warningRule ? `Reducing ${warningRule.category} spending` : 'Building liquid emergency reserve',
      suggestedPrompts: [
        `How can I save ₹2,000 more this month?`,
        `Analyze my ${warningRule ? warningRule.category : 'food'} spending habits`,
        `Am I on track for next month's goals?`,
      ],
    };

    return {
      hero: {
        greeting,
        userFirstName: firstName,
        status,
        statusHeadline,
        statusSubtext,
      },
      todayFocus,
      feed,
      savingsGoal: {
        goalName: 'Monthly Savings Target',
        targetAmount: totalBudgetCap,
        currentAmount: currentSaved,
        percentage: goalPct,
        remainingAmount: Math.max(0, totalBudgetCap - currentSaved),
        targetMonth: 'Current Period',
      },
      coach,
    };
  }
}

export const aiInsightService = new AIInsightService();

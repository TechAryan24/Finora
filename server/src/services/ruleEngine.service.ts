import { TransactionItem, AccountItem, CategoryBudgetInfo } from './financialAnalytics.service';

export interface RuleOutput {
  id: string;
  type: 'WARNING' | 'ACHIEVEMENT' | 'TREND' | 'REMINDER' | 'INFO';
  category: string;
  headline: string;
  badgeText: string;
  priority: number; // 1 (Highest) to 10 (Lowest)
  
  // Metrics
  thisPeriodAmount: number;
  lastPeriodAmount: number;
  differenceAmount: number;
  topMerchant?: string;
  prediction: string;
  suggestion: string;
  recommendedAction: 'SHOW_TRANSACTIONS' | 'CREATE_BUDGET' | 'ASK_AI' | 'MARK_PAID';
}

export class RuleEngineService {
  /**
   * Evaluate all deterministic financial intelligence rules against current and prior transactions
   */
  evaluateRules(
    currentTransactions: TransactionItem[],
    previousTransactions: TransactionItem[],
    accounts: AccountItem[],
    budgets: CategoryBudgetInfo[]
  ): RuleOutput[] {
    const rules: RuleOutput[] = [];

    // Helper: Category totals for current and previous periods
    const currentByCat = this.groupCategoryTotals(currentTransactions);
    const previousByCat = this.groupCategoryTotals(previousTransactions);
    const merchantsByCat = this.groupTopMerchants(currentTransactions);

    // Rule 1: Salary Credited
    const salaryTx = currentTransactions.find(t => t.type === 'INCOME' && (t.category.toLowerCase().includes('salary') || (t.merchant && t.merchant.toLowerCase().includes('salary')) || t.amount >= 10000));
    if (salaryTx) {
      rules.push({
        id: `rule_salary_${salaryTx.id}`,
        type: 'ACHIEVEMENT',
        category: 'Salary & Income',
        headline: `Monthly Salary / Income Credited.`,
        badgeText: `+₹${salaryTx.amount.toLocaleString()} Income`,
        priority: 1,
        thisPeriodAmount: salaryTx.amount,
        lastPeriodAmount: previousByCat.get('Salary & Income') || salaryTx.amount,
        differenceAmount: 0,
        topMerchant: salaryTx.merchant || 'Employer Deposit',
        prediction: 'Your monthly liquidity is strong with positive cash flow.',
        suggestion: 'Consider auto-transferring 20% into your savings reserve.',
        recommendedAction: 'SHOW_TRANSACTIONS',
      });
    }

    // Rule 2: Budget Exceeded / Warning per Category
    for (const b of budgets) {
      const spent = currentByCat.get(b.category) || 0;
      if (b.limit > 0 && spent >= b.limit * 0.8) {
        const isExceeded = spent >= b.limit;
        const diff = spent - b.limit;
        rules.push({
          id: `rule_budget_${b.category}`,
          type: 'WARNING',
          category: b.category,
          headline: isExceeded ? `${b.category} budget exceeded.` : `${b.category} budget near limit (80%+).`,
          badgeText: isExceeded ? `Over by ₹${diff.toLocaleString()}` : `${Math.round((spent / b.limit) * 100)}% Used`,
          priority: isExceeded ? 2 : 4,
          thisPeriodAmount: spent,
          lastPeriodAmount: previousByCat.get(b.category) || 0,
          differenceAmount: spent - (previousByCat.get(b.category) || 0),
          topMerchant: merchantsByCat.get(b.category),
          prediction: isExceeded ? `Spending exceeded your limit by ₹${diff.toLocaleString()}.` : `At this rate, you risk exceeding limit in 3 days.`,
          suggestion: `Pause discretionary orders in ${b.category} for the remainder of this period.`,
          recommendedAction: 'CREATE_BUDGET',
        });
      }
    }

    // Rule 3: Category Spending Spikes (20%+ increase)
    for (const [cat, currentSpent] of currentByCat.entries()) {
      if (cat === 'Salary & Income' || cat === 'Transfer') continue;
      const prevSpent = previousByCat.get(cat) || 0;
      if (prevSpent > 0 && currentSpent > prevSpent * 1.2 && currentSpent >= 1000) {
        const increasePct = Math.round(((currentSpent - prevSpent) / prevSpent) * 100);
        const diff = currentSpent - prevSpent;

        // Don't duplicate if already covered by budget exceeded rule
        if (!rules.some(r => r.category === cat && r.type === 'WARNING')) {
          rules.push({
            id: `rule_spike_${cat}`,
            type: 'WARNING',
            category: cat,
            headline: `${cat} spending increased by ${increasePct}%.`,
            badgeText: `+₹${diff.toLocaleString()} vs last period`,
            priority: 3,
            thisPeriodAmount: currentSpent,
            lastPeriodAmount: prevSpent,
            differenceAmount: diff,
            topMerchant: merchantsByCat.get(cat),
            prediction: `${cat} is running significantly higher than previous periods.`,
            suggestion: `Cook at home or set a weekly cap to control ${cat} expenses.`,
            recommendedAction: 'SHOW_TRANSACTIONS',
          });
        }
      }
    }

    // Rule 4: Credit Card Due / Bill Reminder
    const ccAccount = accounts.find(a => a.type === 'CREDIT_CARD');
    if (ccAccount && Math.abs(ccAccount.currentBalance) > 0) {
      rules.push({
        id: `rule_cc_due`,
        type: 'REMINDER',
        category: 'Bills & Utilities',
        headline: `Credit card payment due soon.`,
        badgeText: `₹${Math.abs(ccAccount.currentBalance).toLocaleString()} Due`,
        priority: 2,
        thisPeriodAmount: Math.abs(ccAccount.currentBalance),
        lastPeriodAmount: Math.abs(ccAccount.currentBalance),
        differenceAmount: 0,
        topMerchant: ccAccount.name,
        prediction: `Paying before the due date avoids interest fees.`,
        suggestion: `Schedule auto-pay from your primary savings account.`,
        recommendedAction: 'MARK_PAID',
      });
    }

    // Default fallback rule if no anomalies exist
    if (rules.length === 0) {
      rules.push({
        id: `rule_healthy_default`,
        type: 'INFO',
        category: 'General',
        headline: `Your spending habits are steady and balanced.`,
        badgeText: `On Track`,
        priority: 10,
        thisPeriodAmount: currentTransactions.reduce((s, t) => s + (t.type === 'EXPENSE' ? t.amount : 0), 0),
        lastPeriodAmount: previousTransactions.reduce((s, t) => s + (t.type === 'EXPENSE' ? t.amount : 0), 0),
        differenceAmount: 0,
        prediction: `You are maintaining your financial targets cleanly.`,
        suggestion: `Keep up your current spending discipline.`,
        recommendedAction: 'ASK_AI',
      });
    }

    // Sort rules by priority ascending (Highest priority first)
    return rules.sort((a, b) => a.priority - b.priority);
  }

  private groupCategoryTotals(txs: TransactionItem[]): Map<string, number> {
    const map = new Map<string, number>();
    for (const t of txs) {
      if (t.type === 'EXPENSE') {
        map.set(t.category, (map.get(t.category) || 0) + t.amount);
      }
    }
    return map;
  }

  private groupTopMerchants(txs: TransactionItem[]): Map<string, string> {
    const counts = new Map<string, Map<string, number>>();
    for (const t of txs) {
      if (t.merchant) {
        if (!counts.has(t.category)) counts.set(t.category, new Map());
        const catMap = counts.get(t.category)!;
        catMap.set(t.merchant, (catMap.get(t.merchant) || 0) + 1);
      }
    }

    const topMap = new Map<string, string>();
    for (const [cat, merchantCounts] of counts.entries()) {
      let topM = '';
      let maxC = 0;
      for (const [m, count] of merchantCounts.entries()) {
        if (count > maxC) {
          maxC = count;
          topM = m;
        }
      }
      if (topM) topMap.set(cat, topM);
    }
    return topMap;
  }
}

export const ruleEngineService = new RuleEngineService();

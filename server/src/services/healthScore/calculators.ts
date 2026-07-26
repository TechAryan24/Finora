import { MetricCalculationResult, ValidationContext, CalculationStatus, ConfidenceLevel } from './healthScore.types';
import { FinancialDataValidationLayer } from './validationLayer';

export class FinancialCalculators {
  
  static getBaseResult(): MetricCalculationResult {
    return {
      score: 0,
      confidence: 'Low',
      status: 'Calculated',
      explanation: '',
      recommendation: '',
      weightMultiplier: 1.0,
    };
  }

  // 1. Savings Rate (Target 20%)
  static calculateSavingsRateScore(context: ValidationContext): MetricCalculationResult {
    const result = this.getBaseResult();
    
    if (!FinancialDataValidationLayer.hasIncome(context)) {
      result.status = 'Insufficient Data';
      result.explanation = 'No income recorded for this period.';
      result.missingDataInfo = 'Income transactions';
      return result;
    }

    const rate = context.savingsRate;
    let score = 0;
    
    if (rate >= 20) score = 100;
    else if (rate >= 10) score = 75 + ((rate - 10) / 10) * 25; // 75 to 99
    else if (rate > 0) score = 40 + ((rate) / 10) * 35; // 40 to 74
    else score = Math.max(0, 40 + rate); // negative savings drops score quickly

    result.score = Math.round(score);
    result.explanation = `Your savings rate is ${rate.toFixed(1)}% of your income.`;
    return result;
  }

  // 2. Budget Discipline
  static calculateBudgetDisciplineScore(context: ValidationContext): MetricCalculationResult {
    const result = this.getBaseResult();
    
    if (!FinancialDataValidationLayer.hasBudgets(context)) {
      result.status = 'Insufficient Data';
      result.explanation = 'No budgets have been set up.';
      result.missingDataInfo = 'Category Budgets';
      return result;
    }

    let totalBudget = 0;
    let totalSpent = 0;
    let overagePenalties = 0;

    context.categoryBudgets.forEach(b => {
      totalBudget += b.limit;
      totalSpent += (b as any).spent || 0; 
      
      const spent = (b as any).spent || 0;
      if (spent > b.limit && b.limit > 0) {
         // 1 point penalty per 1% over budget on individual categories, capped at 20 per category
         const overagePct = ((spent - b.limit) / b.limit) * 100;
         overagePenalties += Math.min(20, overagePct);
      }
    });

    if (totalBudget === 0) {
      result.status = 'Insufficient Data';
      result.explanation = 'Budgets are set up but have 0 limits.';
      result.missingDataInfo = 'Valid Budget Limits';
      return result;
    }

    const overallPct = (totalSpent / totalBudget) * 100;
    let score = 100;
    
    if (overallPct <= 80) score = 100;
    else if (overallPct <= 100) score = 100 - ((overallPct - 80) * 1.5); // scales down to 70
    else score = Math.max(0, 70 - ((overallPct - 100) * 2));

    score = Math.max(0, score - overagePenalties);

    result.score = Math.round(score);
    result.explanation = `You have used ${Math.round(overallPct)}% of your total budget.` + 
      (context.historicalMonths >= 3 ? ' Your budget consistency is well established.' : ' Keep tracking to build historical consistency.');
    return result;
  }

  // 3. Income Stability
  static calculateIncomeStabilityScore(context: ValidationContext): MetricCalculationResult {
    const result = this.getBaseResult();
    
    if (!FinancialDataValidationLayer.hasSufficientHistoryForStability(context)) {
      result.status = 'Insufficient Data';
      result.explanation = 'Need at least 2 months of history to evaluate income stability.';
      result.missingDataInfo = 'Historical income data';
      return result;
    }

    const current = context.currentMonthIncome;
    const previous = context.prevMonthIncome;

    if (previous === 0 && current > 0) {
      result.score = 70;
      result.explanation = 'First month of income detected recently.';
      return result;
    }

    const change = ((current - previous) / previous) * 100;
    let score = 100;
    
    if (change < -10) {
       // Income dropped significantly
       score = Math.max(0, 100 - (Math.abs(change) * 2));
       result.explanation = 'Income has dropped compared to the previous period.';
    } else if (change > 10) {
       result.explanation = 'Income has grown compared to the previous period.';
    } else {
       result.explanation = 'Income is stable.';
    }

    result.score = Math.round(score);
    return result;
  }

  // 4. Spending Stability
  static calculateSpendingStabilityScore(context: ValidationContext): MetricCalculationResult {
    const result = this.getBaseResult();
    
    if (!FinancialDataValidationLayer.hasSufficientHistoryForStability(context)) {
      result.status = 'Insufficient Data';
      result.explanation = 'Need at least 2 months of history to evaluate spending stability.';
      result.missingDataInfo = 'Historical expense data';
      return result;
    }

    const current = context.currentMonthExpenses;
    const previous = context.prevMonthExpenses;

    if (previous === 0 && current > 0) {
      result.score = 50; 
      result.explanation = 'First month of expenses detected recently.';
      return result;
    }

    const change = ((current - previous) / previous) * 100;
    let score = 100;
    
    // We want expenses to be stable or decreasing. Spikes are bad.
    if (change > 15) {
       score = Math.max(0, 100 - ((change - 15) * 1.5));
       result.explanation = 'Spending spiked significantly compared to the previous period.';
    } else if (change < -15) {
       score = 100; // Large drop in expenses is good for health score
       result.explanation = 'Spending dropped significantly compared to the previous period.';
    } else {
       score = 90; // Stable
       result.explanation = 'Spending is stable.';
    }

    result.score = Math.round(score);
    return result;
  }

  // 5. Emergency Fund
  static calculateEmergencyFundScore(context: ValidationContext): MetricCalculationResult {
    const result = this.getBaseResult();
    
    if (!FinancialDataValidationLayer.hasSavingsAccounts(context)) {
      result.status = 'Insufficient Data';
      result.explanation = 'No savings accounts found to evaluate emergency fund.';
      result.missingDataInfo = 'Savings Account';
      return result;
    }

    // Target: 3 months of current expenses in savings
    const targetFund = context.currentMonthExpenses * 3;
    const savingsBalance = context.accounts
      .filter(a => a.type === 'SAVINGS' && !a.isArchived)
      .reduce((sum, a) => sum + a.currentBalance, 0);

    if (targetFund === 0) {
        // Edge case: no expenses recorded yet
        result.score = savingsBalance > 0 ? 100 : 50;
        result.explanation = 'Savings balance exists, but no expenses to compare against yet.';
        return result;
    }

    const coveragePct = (savingsBalance / targetFund) * 100;
    let score = Math.min(100, (coveragePct / 100) * 100);

    result.score = Math.round(score);
    result.explanation = `You have ${(savingsBalance/context.currentMonthExpenses || 0).toFixed(1)} months of expenses saved.`;
    return result;
  }

  // 6. Debt Ratio
  static calculateDebtRatioScore(context: ValidationContext): MetricCalculationResult {
    const result = this.getBaseResult();
    
    if (!FinancialDataValidationLayer.hasDebtAccounts(context)) {
      // It's perfectly healthy to NOT have debt. But we don't score it as 100/100 to inflate the score,
      // we mark it as Not Applicable and normalize weights.
      result.status = 'Not Applicable';
      result.explanation = 'No credit cards or debt accounts detected.';
      return result;
    }

    const totalCreditLimit = 10000; // Placeholder for credit limit logic. In a real system, we'd sum limits. 
    // Assuming credit cards in the system have balances representing debt.
    const debtBalance = context.accounts
      .filter(a => a.type === 'CREDIT_CARD' && !a.isArchived)
      .reduce((sum, a) => sum + Math.abs(a.currentBalance), 0);
      
    // Without credit limits, we evaluate debt to income ratio
    if (context.currentMonthIncome <= 0) {
      if (debtBalance > 0) {
         result.score = 20; // Debt with no income
         result.explanation = 'Carrying debt without current monthly income.';
         return result;
      } else {
         result.score = 100;
         result.explanation = 'No debt carried and no income.';
         return result;
      }
    }

    const dti = (debtBalance / (context.currentMonthIncome * 12)) * 100; // Approx yearly DTI
    let score = 100;
    if (dti > 40) score = Math.max(0, 100 - ((dti - 40) * 2));
    else if (dti > 20) score = 80;
    
    result.score = Math.round(score);
    result.explanation = `Your estimated debt-to-income ratio is ${dti.toFixed(1)}%.`;
    return result;
  }
}

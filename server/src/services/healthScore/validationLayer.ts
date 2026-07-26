import { ValidationContext } from './healthScore.types';

export class FinancialDataValidationLayer {
  
  static hasIncome(context: ValidationContext): boolean {
    return context.currentMonthIncome > 0;
  }

  static hasBudgets(context: ValidationContext): boolean {
    return context.categoryBudgets && context.categoryBudgets.length > 0;
  }

  static hasSufficientHistoryForStability(context: ValidationContext): boolean {
    // We require at least 2 months of history to even calculate stability (to compare current vs past).
    // The confidence engine will lower confidence if it's < 6 months, but < 2 is insufficient data.
    return context.historicalMonths >= 2;
  }

  static hasSavingsAccounts(context: ValidationContext): boolean {
    return context.accounts.some(a => a.type === 'SAVINGS' && !a.isArchived);
  }

  static hasDebtAccounts(context: ValidationContext): boolean {
    return context.accounts.some(a => a.type === 'CREDIT_CARD' && !a.isArchived);
  }

  // General check
  static validate(context: ValidationContext) {
    return {
      canCalculateSavingsRate: this.hasIncome(context),
      canCalculateBudgets: this.hasBudgets(context),
      canCalculateStability: this.hasSufficientHistoryForStability(context),
      canCalculateEmergencyFund: this.hasSavingsAccounts(context),
      canCalculateDebtRatio: this.hasDebtAccounts(context)
    };
  }
}

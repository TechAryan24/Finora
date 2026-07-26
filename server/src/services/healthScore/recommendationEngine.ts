import { MetricCalculationResult, TopPriorityItem } from './healthScore.types';

export class RecommendationEngine {
  
  static generatePriorities(results: Record<string, MetricCalculationResult>): TopPriorityItem[] {
    const priorities: TopPriorityItem[] = [];
    
    // Sort metrics by score ascending (lowest score first), excluding Insufficient Data / Not Applicable
    const validMetrics = Object.entries(results)
      .filter(([_, result]) => result.status === 'Calculated' && result.score < 80)
      .sort((a, b) => a[1].score - b[1].score);

    let rank = 1;

    // 1. Add Data-Gathering priorities first if there's missing data
    const missingMetrics = Object.entries(results).filter(([_, r]) => r.status === 'Insufficient Data');
    for (const [key, result] of missingMetrics) {
      if (rank > 2) break; // Max 2 missing data recommendations
      const priority = this.getMissingDataRules(key, result, rank);
      if (priority) {
        priorities.push(priority);
        rank++;
      }
    }

    // 2. Add actual financial priorities
    for (const [key, result] of validMetrics) {
      if (rank > 3) break; // Return max 3 priorities overall

      const priority = this.getPriorityRules(key, result, rank);
      if (priority) {
        priorities.push(priority);
        rank++;
      }
    }

    // Fallback if score is perfect or no data
    if (priorities.length === 0) {
      priorities.push({
        rank: 1,
        title: 'Maintain current habits',
        category: 'General',
        estimatedImpact: 5,
        actionText: 'Review Insights',
        actionLink: '/ai-insights'
      });
    }

    return priorities;
  }

  private static getPriorityRules(key: string, result: MetricCalculationResult, rank: number): TopPriorityItem | null {
    const impact = Math.round((100 - result.score) * 0.2); // Potential impact estimate

    switch (key) {
      case 'savingsRate':
        return {
          rank,
          title: 'Increase monthly savings',
          category: 'Savings',
          estimatedImpact: impact,
          actionText: 'Set a Budget',
          actionLink: '/budgets'
        };
      case 'budgetDiscipline':
        return {
          rank,
          title: 'Reduce category overspending',
          category: 'Budgeting',
          estimatedImpact: impact,
          actionText: 'Review Budgets',
          actionLink: '/budgets'
        };
      case 'emergencyFund':
        return {
          rank,
          title: 'Build your emergency fund',
          category: 'Savings',
          estimatedImpact: impact,
          actionText: 'Transfer Funds',
          actionLink: '/accounts'
        };
      case 'debtRatio':
        return {
          rank,
          title: 'Lower credit utilization',
          category: 'Debt Management',
          estimatedImpact: impact,
          actionText: 'Review Accounts',
          actionLink: '/accounts'
        };
      case 'spendingStability':
        return {
          rank,
          title: 'Stabilize monthly spending',
          category: 'Expenses',
          estimatedImpact: impact,
          actionText: 'View Insights',
          actionLink: '/ai-insights'
        };
      case 'incomeStability':
        return null; // Hard to give a quick app action for income stability
      default:
        return null;
    }
  }

  private static getMissingDataRules(key: string, result: MetricCalculationResult, rank: number): TopPriorityItem | null {
    switch (key) {
      case 'emergencyFund':
        return {
          rank,
          title: 'Connect a Savings Account',
          category: 'Data Integration',
          estimatedImpact: 10,
          actionText: 'Connect Accounts',
          actionLink: '/accounts'
        };
      case 'budgetDiscipline':
        return {
          rank,
          title: 'Set up your first Budget',
          category: 'Data Integration',
          estimatedImpact: 15,
          actionText: 'Create Budget',
          actionLink: '/budgets'
        };
      case 'savingsRate':
      case 'spendingStability':
      case 'incomeStability':
        return {
          rank,
          title: 'Keep tracking transactions',
          category: 'Data Integration',
          estimatedImpact: 10,
          actionText: 'Add Transactions',
          actionLink: '/dashboard'
        };
      default:
        return null;
    }
  }
}

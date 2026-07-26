import { MetricCalculationResult, ConfidenceLevel, ValidationContext } from './healthScore.types';

export class ConfidenceEngine {
  
  static calculateOverallConfidence(
    results: Record<string, MetricCalculationResult>,
    context: ValidationContext
  ): ConfidenceLevel {
    let score = 0;

    // 1. Historical Data (Max 50 points)
    // 6 months is the gold standard (100% of 50 points = 50)
    // 3 months = 25 points
    // 1 month = 8 points
    const historyPoints = Math.min(50, (context.historicalMonths / 6) * 50);
    score += historyPoints;

    // 2. Data Completeness (Max 30 points)
    // How many metrics were actually 'Calculated' vs 'Insufficient Data'?
    const values = Object.values(results);
    const validCount = values.filter(r => r.status === 'Calculated' || r.status === 'Not Applicable').length;
    const completenessPoints = (validCount / values.length) * 30;
    score += completenessPoints;

    // 3. Connected Accounts (Max 20 points)
    // Having multiple accounts (checking, savings, credit) usually implies a more complete financial picture.
    const accountTypes = new Set(context.accounts.filter(a => !a.isArchived).map(a => a.type));
    const typesPoints = Math.min(20, accountTypes.size * 10);
    score += typesPoints;

    if (score >= 80) return 'High';
    if (score >= 50) return 'Medium';
    return 'Low';
  }

}

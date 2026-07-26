import { ValidationContext, MetricCalculationResult, HealthScoreBreakdown, SnapshotCard } from './healthScore.types';
import { FinancialCalculators } from './calculators';
import { ConfidenceEngine } from './confidenceEngine';
import { RecommendationEngine } from './recommendationEngine';

export class HealthScoreEngine {
  
  // Base target weights (sum to 100)
  private static readonly WEIGHTS = {
    savingsRate: 30,
    budgetDiscipline: 25,
    incomeStability: 15,
    spendingStability: 15,
    emergencyFund: 10,
    debtRatio: 5,
  };

  static calculate(context: ValidationContext): HealthScoreBreakdown {
    // 1. Calculate individual metrics independently
    const results: Record<string, MetricCalculationResult> = {
      savingsRate: FinancialCalculators.calculateSavingsRateScore(context),
      budgetDiscipline: FinancialCalculators.calculateBudgetDisciplineScore(context),
      incomeStability: FinancialCalculators.calculateIncomeStabilityScore(context),
      spendingStability: FinancialCalculators.calculateSpendingStabilityScore(context),
      emergencyFund: FinancialCalculators.calculateEmergencyFundScore(context),
      debtRatio: FinancialCalculators.calculateDebtRatioScore(context),
    };

    // 2. Determine Overall Confidence
    const confidenceLevel = ConfidenceEngine.calculateOverallConfidence(results, context);

    // 3. Normalize Weights based on Data Availability
    // If a metric is 'Insufficient Data' or 'Not Applicable', its weight is excluded and the rest are scaled up.
    let validWeightSum = 0;
    for (const [key, result] of Object.entries(results)) {
      if (result.status === 'Calculated') {
        validWeightSum += (this.WEIGHTS as any)[key];
      }
    }

    let overallScore = 0;
    
    // 4. Calculate Normalized Score
    for (const [key, result] of Object.entries(results)) {
      if (result.status === 'Calculated') {
        const originalWeight = (this.WEIGHTS as any)[key];
        const normalizedWeight = validWeightSum > 0 ? (originalWeight / validWeightSum) : 0;
        result.weightMultiplier = normalizedWeight;
        overallScore += result.score * normalizedWeight;
      } else {
        result.weightMultiplier = 0;
      }
    }

    overallScore = validWeightSum > 0 ? Math.round(overallScore) : 0;

    // 5. Build Snapshot Cards for UI
    const snapshotCards = HealthScoreEngine.buildSnapshotCards(results);

    // 6. Generate Recommendations
    const topPriorities = RecommendationEngine.generatePriorities(results);

    console.log('[HealthScoreEngine Debug] --- PIPELINE START ---');
    console.log(`[HealthScoreEngine Debug] Total Accounts: ${context.accounts.length}`);
    console.log(`[HealthScoreEngine Debug] Total Transactions: ${context.incomeCount + context.expenseCount}`);
    console.log(`[HealthScoreEngine Debug] Income Transactions: ${context.incomeCount}`);
    console.log(`[HealthScoreEngine Debug] Expense Transactions: ${context.expenseCount}`);
    console.log(`[HealthScoreEngine Debug] Current Month Income: ${context.currentMonthIncome}`);
    console.log(`[HealthScoreEngine Debug] Current Month Expenses: ${context.currentMonthExpenses}`);
    console.log(`[HealthScoreEngine Debug] Savings Rate: ${context.savingsRate}%`);
    console.log(`[HealthScoreEngine Debug] Historical Months: ${context.historicalMonths}`);
    
    for (const [key, result] of Object.entries(results)) {
       console.log(`[HealthScoreEngine Debug] Metric [${key}]: Status=${result.status}, Score=${result.score}, WeightMult=${result.weightMultiplier}`);
    }

    console.log(`[HealthScoreEngine Debug] Final Health Score: ${overallScore}`);
    console.log(`[HealthScoreEngine Debug] Confidence: ${confidenceLevel}`);
    console.log(`[HealthScoreEngine Debug] Recommendations generated: ${topPriorities.length}`);
    console.log('[HealthScoreEngine Debug] --- PIPELINE END ---');

    // 7. Extract strengths and weaknesses for AI Summary
    const strengths = Object.entries(results)
      .filter(([_, r]) => r.status === 'Calculated' && r.score >= 80)
      .map(([k, _]) => `Strong ${HealthScoreEngine.formatKey(k)}`);
    
    const weaknesses = Object.entries(results)
      .filter(([_, r]) => r.status === 'Calculated' && r.score < 60)
      .map(([k, _]) => `Needs improvement in ${HealthScoreEngine.formatKey(k)}`);

    if (strengths.length === 0) strengths.push('Beginning financial tracking');
    if (weaknesses.length === 0) weaknesses.push('Maintaining current strong habits');

    // 8. Trends and historical
    // Find monthly change based on historicalScores
    let monthlyChange = 0;
    if (context.historicalScores && context.historicalScores.length > 0) {
      const lastScore = context.historicalScores[context.historicalScores.length - 1].score;
      monthlyChange = overallScore - lastScore;
    }
    
    let trend: 'UP' | 'DOWN' | 'STABLE' = 'STABLE';
    if (monthlyChange > 0) trend = 'UP';
    if (monthlyChange < 0) trend = 'DOWN';

    // 9. Format output
    const grade = HealthScoreEngine.calculateGrade(overallScore, validWeightSum === 0);
    const rating = HealthScoreEngine.calculateRating(overallScore, validWeightSum === 0);
    
    // AI summary is populated by the orchestrator (report.service.ts) using Gemini later.
    // The explanation here is the deterministic fallback.
    const explanation = validWeightSum > 0 
      ? `Your score is based on ${Object.values(results).filter(r => r.status === 'Calculated').length} valid metrics.`
      : `Not enough data to calculate a reliable score. Please connect accounts or add transactions.`;

    return {
      score: overallScore,
      grade,
      rating,
      confidenceLevel,
      explanation,
      percentile: Math.min(99, Math.max(1, overallScore - 10)), // simple deterministic mock percentile
      lastUpdated: new Date().toISOString(),
      monthlyChange,
      trend,
      statusBadge: validWeightSum === 0 ? 'Insufficient Data' : (overallScore >= 75 ? 'Excellent' : overallScore >= 60 ? 'Good' : 'Needs Attention'),
      snapshotCards,
      topPriorities,
      strengths,
      weaknesses,
      historicalScores: context.historicalScores || [],
    };
  }

  private static formatKey(key: string): string {
    return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
  }

  private static calculateGrade(score: number, noData: boolean): any {
    if (noData) return 'N/A';
    if (score >= 95) return 'A+';
    if (score >= 90) return 'A';
    if (score >= 85) return 'B+';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  }

  private static calculateRating(score: number, noData: boolean): string {
    if (noData) return 'Insufficient Data';
    if (score >= 90) return 'Excellent Financial Health';
    if (score >= 80) return 'Good Financial Health';
    if (score >= 70) return 'Fair Financial Health';
    if (score >= 60) return 'Poor Financial Health';
    return 'Critical Financial Health';
  }

  private static buildSnapshotCards(results: Record<string, MetricCalculationResult>): SnapshotCard[] {
    const mapToCard = (key: string, result: MetricCalculationResult, title: string, icon: string): SnapshotCard => {
      let status: SnapshotCard['status'] = 'Insufficient Data';
      let statusType: SnapshotCard['statusType'] = 'NEUTRAL';
      
      if (result.status === 'Calculated') {
        if (result.score >= 80) { status = 'Excellent'; statusType = 'HEALTHY'; }
        else if (result.score >= 60) { status = 'Good'; statusType = 'HEALTHY'; }
        else if (result.score >= 40) { status = 'Needs Attention'; statusType = 'WARNING'; }
        else { status = 'Needs Improvement'; statusType = 'CRITICAL'; }
      }

      return {
        key,
        title,
        icon,
        status,
        statusType,
        score: result.score,
        description: result.explanation || result.missingDataInfo || 'No data',
        recommendation: result.recommendation || 'Keep tracking data',
        weightPct: Math.round(result.weightMultiplier * 100),
        isInsufficientData: result.status !== 'Calculated'
      };
    };

    return [
      mapToCard('savingsRate', results.savingsRate, 'Savings Rate', 'piggy-bank'),
      mapToCard('budgetDiscipline', results.budgetDiscipline, 'Budget Discipline', 'target'),
      mapToCard('incomeStability', results.incomeStability, 'Income Stability', 'trending-up'),
      mapToCard('spendingStability', results.spendingStability, 'Expense Stability', 'activity'),
      mapToCard('emergencyFund', results.emergencyFund, 'Emergency Savings', 'shield'),
      mapToCard('debtRatio', results.debtRatio, 'Debt Ratio', 'credit-card')
    ];
  }

}

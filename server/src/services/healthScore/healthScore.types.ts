import { AccountItem, TransactionItem, CategoryBudgetInfo, HistoricalScorePoint } from '../financialAnalytics.service';

export type CalculationStatus = 'Calculated' | 'Preliminary' | 'Insufficient Data' | 'Not Applicable';
export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface MetricCalculationResult {
  score: number; // 0-100
  confidence: ConfidenceLevel;
  status: CalculationStatus;
  explanation: string;
  recommendation: string;
  missingDataInfo?: string;
  weightMultiplier: number;
}

export interface ValidationContext {
  userId: string;
  historicalMonths: number;
  transactions: TransactionItem[];
  incomeCount: number;
  expenseCount: number;
  accounts: AccountItem[];
  categoryBudgets: CategoryBudgetInfo[];
  currentMonthIncome: number;
  currentMonthExpenses: number;
  prevMonthIncome: number;
  prevMonthExpenses: number;
  historicalScores: HistoricalScorePoint[];
  netCashFlow: number;
  savingsRate: number;
}

export interface SnapshotCard {
  key: string;
  title: string;
  icon: string;
  status: 'Excellent' | 'Good' | 'Stable' | 'Needs Attention' | 'Needs Improvement' | 'Insufficient Data';
  statusType: 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'NEUTRAL';
  score: number;
  description: string;
  recommendation: string;
  weightPct: number;
  isInsufficientData?: boolean;
}

export interface TopPriorityItem {
  rank: number;
  title: string;
  estimatedImpact: number;
  category: string;
  actionText: string;
  actionLink: string;
}

export interface HealthScoreBreakdown {
  score: number;
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' | 'F' | 'N/A';
  rating: string;
  confidenceLevel: ConfidenceLevel;
  explanation: string;
  percentile: number;
  lastUpdated: string;
  monthlyChange: number;
  trend: 'UP' | 'DOWN' | 'STABLE';
  statusBadge: string;
  snapshotCards: SnapshotCard[];
  topPriorities: TopPriorityItem[];
  strengths: string[];
  weaknesses: string[];
  historicalScores: HistoricalScorePoint[];
  bestMonth?: { month: string; score: number };
  worstMonth?: { month: string; score: number };
  aiSummary?: string;
}

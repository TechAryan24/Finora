export type HealthStatus = 'GOOD' | 'FAIR' | 'ATTENTION';

export interface AIHeroData {
  greeting: string;
  userFirstName: string;
  status: HealthStatus;
  statusHeadline: string;
  statusSubtext: string;
}

export interface TodaysFocusData {
  id: string;
  title: string;
  description: string;
  potentialSavings?: number;
  actionText: string;
  actionType: 'REDUCE_DINING' | 'SET_BUDGET' | 'CANCEL_SUBSCRIPTION' | 'REVIEW_BILL';
  category?: string;
}

export interface FeedInsightItem {
  id: string;
  type: 'WARNING' | 'ACHIEVEMENT' | 'TREND' | 'REMINDER' | 'INFO';
  iconName: 'food' | 'salary' | 'goal' | 'bill' | 'shopping' | 'sparkles';
  headline: string;
  badgeText: string;
  timestamp: string;
  
  // Expanded details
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
}

export interface SavingsGoalData {
  goalName: string;
  targetAmount: number;
  currentAmount: number;
  percentage: number;
  remainingAmount: number;
  targetMonth: string;
}

export interface AICoachData {
  insightText: string;
  biggestOpportunity: string;
  suggestedPrompts: string[];
}

export interface FinancialHomeFeedData {
  hero: AIHeroData;
  todayFocus: TodaysFocusData;
  feed: FeedInsightItem[];
  savingsGoal: SavingsGoalData;
  coach: AICoachData;
}

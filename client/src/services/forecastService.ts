import { apiClient } from './apiClient';

export interface CategoryForecastItem {
  category: string;
  currentSpent: number;
  historicalAvg: number;
  forecastAmount: number;
  changePercentage: number;
  trendDirection: 'UP' | 'DOWN' | 'STABLE';
  confidenceScore: number;
  confidenceLevel: 'High' | 'Medium' | 'Low';
  reason: string;
  iconName: string;
  color: string;
}

export interface MajorCashOutflow {
  id: string;
  title: string;
  amount: number;
  expectedDate: string;
  category: string;
  probability: number;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  riskNote: string;
}

export interface ForecastRiskAlert {
  id: string;
  title: string;
  description: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  reason: string;
  expectedImpact: number;
  suggestedAction: string;
}

export interface ForecastRecommendation {
  id: string;
  title: string;
  description: string;
  actionText: string;
  actionKey: string;
  estimatedSavings: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  confidence: number;
}

export interface ChartDataPoint {
  period: string;
  actual: number | null;
  forecast: number | null;
  upperBound: number | null;
  lowerBound: number | null;
  isProjected: boolean;
}

export interface ForecastOverview {
  predictedExpenses: number;
  predictedIncome: number;
  predictedSavings: number;
  safeDiscretionarySpending: number;
  confidenceScore: number;
  confidenceLevel: 'High' | 'Medium' | 'Low';
  totalHistoricalMonths: number;
  activeAccountsCount: number;
  healthImpactDelta: number;
}

export interface StructuredAiSummary {
  headline?: string;
  summary?: string;
  doingWell?: string;
  toImprove?: string;
  recommendedAction?: string;
}

export interface SpendingForecastData {
  overview: ForecastOverview;
  chartData: ChartDataPoint[];
  categoryForecasts: CategoryForecastItem[];
  majorOutflows: MajorCashOutflow[];
  risks: ForecastRiskAlert[];
  recommendations: ForecastRecommendation[];
  aiExplanation?: string;
  structuredAiSummary?: StructuredAiSummary | null;
}

export const forecastService = {
  getForecast: async (): Promise<SpendingForecastData> => {
    const response = await apiClient.get('/forecast');
    return response.data.data;
  },

  recalculateForecast: async (): Promise<SpendingForecastData> => {
    const response = await apiClient.post('/forecast/recalculate');
    return response.data.data;
  },

  getAuditTrace: async (): Promise<any> => {
    const response = await apiClient.get('/forecast/audit');
    return response.data.data;
  },
};

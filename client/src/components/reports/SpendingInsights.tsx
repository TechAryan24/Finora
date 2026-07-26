import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, AlertTriangle, Info, Sparkles, ArrowRight } from 'lucide-react';
import { type ReportInsight } from '@/services/reportService';

const INSIGHT_CONFIG = {
  positive: {
    icon: TrendingUp,
    bg: 'bg-emerald-500/8 border-emerald-500/20',
    iconBg: 'bg-emerald-500/15',
    iconColor: 'text-emerald-600',
    titleColor: 'text-emerald-700 dark:text-emerald-400',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-amber-500/8 border-amber-500/20',
    iconBg: 'bg-amber-500/15',
    iconColor: 'text-amber-600',
    titleColor: 'text-amber-700 dark:text-amber-400',
  },
  negative: {
    icon: TrendingDown,
    bg: 'bg-red-500/8 border-red-500/20',
    iconBg: 'bg-red-500/15',
    iconColor: 'text-red-600',
    titleColor: 'text-red-700 dark:text-red-400',
  },
  info: {
    icon: Info,
    bg: 'bg-blue-500/8 border-blue-500/20',
    iconBg: 'bg-blue-500/15',
    iconColor: 'text-blue-600',
    titleColor: 'text-blue-700 dark:text-blue-400',
  },
};

interface SpendingInsightsProps {
  data: ReportInsight[];
}

export default function SpendingInsights({ data }: SpendingInsightsProps) {
  // Cap at 4 top AI insights for executive dashboard view
  const topInsights = data.slice(0, 4);

  return (
    <Card className="rounded-2xl border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-extrabold flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Monthly Insights
          </CardTitle>
          <Link
            to="/ai-insights"
            className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
          >
            View All AI Insights <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <CardDescription>
          Curated AI financial observations and recommendations
        </CardDescription>
      </CardHeader>
      <CardContent>
        {topInsights.length === 0 ? (
          <div className="text-center text-muted-foreground text-sm font-medium py-8">
            Add more transactions to generate custom AI insights.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {topInsights.map((insight) => {
              const config = INSIGHT_CONFIG[insight.type] || INSIGHT_CONFIG.info;
              const Icon = config.icon;
              return (
                <div
                  key={insight.id}
                  className={`rounded-xl border p-3.5 flex gap-3 ${config.bg}`}
                >
                  <div className={`p-2 rounded-xl h-fit shrink-0 ${config.iconBg}`}>
                    <Icon className={`h-4 w-4 ${config.iconColor}`} />
                  </div>
                  <div>
                    <p className={`text-xs font-extrabold mb-1 ${config.titleColor}`}>
                      {insight.title}
                    </p>
                    <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                      {insight.message}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

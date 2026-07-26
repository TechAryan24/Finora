import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles } from 'lucide-react';
import { type BudgetInsight } from '@/services/budgetService';

interface BudgetInsightsPanelProps {
  insights: BudgetInsight[];
}

export default function BudgetInsightsPanel({ insights }: BudgetInsightsPanelProps) {
  return (
    <Card className="border-purple-500/20 rounded-3xl bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-blue-500/10 shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-extrabold text-lg">
            <Sparkles className="h-5 w-5" /> AI Budget Insights & Recommendations
          </div>
          <Badge variant="outline" className="bg-purple-500/10 text-purple-600 border-purple-500/30 text-xs font-bold">
            Live Intelligence
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {insights.map((ins) => (
          <div key={ins.id} className="p-4 rounded-2xl bg-card/80 border border-border/50 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-purple-500">
              <span>{ins.category}</span>
              <Badge variant="secondary" className={`text-[10px] font-bold ${ins.badgeColor || ''}`}>
                {ins.badge}
              </Badge>
            </div>
            <p className="text-xs font-semibold leading-relaxed text-foreground">
              {ins.message}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

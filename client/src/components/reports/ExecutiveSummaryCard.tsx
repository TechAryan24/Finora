import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCurrency } from '@/context/CurrencyContext';
import { type ReportSummary } from '@/services/reportService';

interface ExecutiveSummaryCardProps {
  summary: ReportSummary;
}

export default function ExecutiveSummaryCard({ summary }: ExecutiveSummaryCardProps) {
  const { format: fmt } = useCurrency();

  const isPositiveNet = summary.netCashFlow >= 0;
  const savingsRate = summary.savingsRate >= 0 ? summary.savingsRate : 0;
  
  // Construct a concise 2-3 sentence AI summary
  let aiNarrative = '';
  if (isPositiveNet) {
    aiNarrative = `You generated a positive cash flow of ${fmt(summary.netCashFlow)} with a strong ${savingsRate}% savings rate this period. `;
  } else {
    aiNarrative = `Your expenses exceeded income by ${fmt(Math.abs(summary.netCashFlow))} this period. `;
  }

  if (summary.comparison.expenseChange < 0) {
    aiNarrative += `Spending decreased by ${Math.abs(summary.comparison.expenseChange)}% compared to the previous period, demonstrating healthy expense control. `;
  } else if (summary.comparison.expenseChange > 0) {
    aiNarrative += `Expenses increased by ${summary.comparison.expenseChange}% compared to last period, primarily driven by top spending categories. `;
  } else {
    aiNarrative += `Spending remained steady compared to the previous period. `;
  }

  if (summary.highestExpense) {
    aiNarrative += `Your largest individual transaction was ${fmt(summary.highestExpense.amount)} at ${summary.highestExpense.merchant}.`;
  }

  return (
    <Card className="rounded-2xl border-primary/20 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent shadow-sm overflow-hidden relative">
      <CardContent className="p-5 md:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex gap-4 items-start">
          <div className="p-3 rounded-2xl bg-primary text-primary-foreground shrink-0 shadow-md">
            <Sparkles className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                AI Executive Summary
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                Real-time
              </span>
            </div>
            <p className="text-sm md:text-base font-semibold text-foreground leading-relaxed max-w-3xl">
              {aiNarrative}
            </p>
          </div>
        </div>

        <Link
          to="/ai-insights"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors whitespace-nowrap self-end md:self-center shrink-0 bg-background/80 hover:bg-background px-3.5 py-2 rounded-xl border border-primary/20 shadow-sm"
        >
          View AI Insights
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardContent>
    </Card>
  );
}

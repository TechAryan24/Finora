import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RefreshCw, Calendar, TrendingDown } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { type RecurringItem } from '@/services/reportService';
import { format } from 'date-fns';

const CONFIDENCE_COLOR = (c: number) =>
  c >= 75 ? 'text-emerald-500 bg-emerald-500/10'
  : c >= 50 ? 'text-amber-500 bg-amber-500/10'
  : 'text-blue-500 bg-blue-500/10';

const FREQ_COLOR: Record<string, string> = {
  Weekly: 'bg-purple-500/10 text-purple-600',
  Monthly: 'bg-primary/10 text-primary',
  Quarterly: 'bg-blue-500/10 text-blue-600',
  Annual: 'bg-emerald-500/10 text-emerald-600',
};

interface RecurringExpensesProps {
  data: RecurringItem[];
}

export default function RecurringExpenses({ data }: RecurringExpensesProps) {
  const { format: fmt } = useCurrency();

  if (data.length === 0) {
    return (
      <Card className="rounded-2xl border-border/50">
        <CardHeader>
          <CardTitle className="text-base font-extrabold">Recurring Expenses</CardTitle>
          <CardDescription>Auto-detected repeating payments</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-32 gap-2 text-muted-foreground">
          <RefreshCw className="h-8 w-8 opacity-30" />
          <p className="text-sm font-semibold">No recurring patterns detected yet.</p>
          <p className="text-xs">Add more transactions over multiple months to detect patterns.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-extrabold">Recurring Expenses</CardTitle>
        <CardDescription>
          Auto-detected · {fmt(data.reduce((s, r) => s + r.monthlyEstimate, 0))}/month estimated
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data.map((item, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-border/30 hover:bg-muted/30 transition-colors">
              {/* Icon */}
              <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                <RefreshCw className="h-4 w-4 text-primary" />
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-bold capitalize truncate">{item.merchant}</p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${FREQ_COLOR[item.frequency] ?? 'bg-muted text-muted-foreground'}`}>
                    {item.frequency}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${CONFIDENCE_COLOR(item.confidence)}`}>
                    {item.confidence}% confidence
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-[11px] text-muted-foreground font-medium flex-wrap">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Next: {format(new Date(item.nextExpectedDate), 'MMM d, yyyy')}
                  </span>
                  <span className="flex items-center gap-1">
                    <TrendingDown className="h-3 w-3" />
                    {fmt(item.yearlyEstimate)}/yr
                  </span>
                  <span>{item.occurrences} occurrences</span>
                </div>
              </div>

              {/* Amounts */}
              <div className="text-right shrink-0">
                <p className="text-sm font-extrabold">{fmt(item.avgAmount)}</p>
                <p className="text-[11px] text-muted-foreground font-medium">{fmt(item.monthlyEstimate)}/mo</p>
              </div>
            </div>
          ))}
        </div>

        {/* Monthly total footer */}
        <div className="mt-4 p-3 rounded-xl bg-muted/40 border border-border/30 flex justify-between items-center">
          <div>
            <p className="text-xs font-bold">Estimated Recurring Cost</p>
            <p className="text-[11px] text-muted-foreground font-medium">Based on detected patterns</p>
          </div>
          <div className="text-right">
            <p className="text-base font-extrabold text-primary">
              {fmt(data.reduce((s, r) => s + r.monthlyEstimate, 0))}/mo
            </p>
            <p className="text-[11px] text-muted-foreground font-medium">
              {fmt(data.reduce((s, r) => s + r.yearlyEstimate, 0))}/yr
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

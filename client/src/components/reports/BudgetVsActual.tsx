import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Cell,
} from 'recharts';
import { useCurrency } from '@/context/CurrencyContext';
import { type BudgetVsActual } from '@/services/reportService';
import { AlertTriangle, ArrowRight, CheckCircle2, PieChart } from 'lucide-react';

interface BudgetVsActualProps {
  data: BudgetVsActual | null;
}

function CustomTooltip({ active, payload, label, fmt }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border/60 rounded-2xl shadow-xl p-3 min-w-[160px]">
      <p className="text-xs font-bold mb-2">{label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex justify-between gap-4 text-xs font-semibold">
          <span style={{ color: p.fill }}>{p.name}</span>
          <span>{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function BudgetVsActualChart({ data }: BudgetVsActualProps) {
  const { format: fmt, currencyInfo } = useCurrency();

  if (!data || data.categories.length === 0) {
    return (
      <Card className="rounded-2xl border-border/50 h-full flex flex-col justify-between">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-extrabold flex items-center gap-2">
              <PieChart className="h-4 w-4 text-primary" />
              Budget Snapshot
            </CardTitle>
            <Link
              to="/budgets"
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              View Full Analysis <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <CardDescription>Budget vs actual spending comparison</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center flex-1 min-h-[280px] text-muted-foreground text-sm font-medium">
          <div className="text-center space-y-1">
            <AlertTriangle className="h-8 w-8 text-amber-500/60 mx-auto" />
            <p className="font-semibold">No active budget categories set.</p>
            <p className="text-xs">Set up budget goals in the Budgets section.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const chartData = data.categories.map((c) => ({
    category: c.category.length > 12 ? c.category.slice(0, 12) + '…' : c.category,
    fullCategory: c.category,
    Budget: c.budget,
    Spent: c.spent,
    overBudget: c.overBudget,
    percentUsed: c.percentUsed,
  }));

  const overBudgetCategories = data.categories
    .filter((c) => c.overBudget)
    .sort((a, b) => (b.spent - b.budget) - (a.spent - a.budget))
    .slice(0, 3);

  const overallPercent = Math.round((data.totalSpent / Math.max(data.totalBudget, 1)) * 100);

  return (
    <Card className="rounded-2xl border-border/50 h-full flex flex-col justify-between">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-extrabold flex items-center gap-2">
            <PieChart className="h-4 w-4 text-primary" />
            Budget Snapshot
          </CardTitle>
          <Link
            to="/budgets"
            className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
          >
            View Full Analysis <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <CardDescription>
          {fmt(data.totalSpent)} spent of {fmt(data.totalBudget)} allocated ·{' '}
          <span className={data.totalSpent > data.totalBudget ? 'text-red-500 font-bold' : 'text-emerald-600 font-bold'}>
            {data.totalSpent > data.totalBudget
              ? `Over by ${fmt(data.totalSpent - data.totalBudget)}`
              : `${fmt(data.totalRemaining)} remaining`}
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between space-y-3 pt-1">
        {/* Budget Utilization Progress */}
        <div className="p-3 rounded-xl bg-muted/40 border border-border/30">
          <div className="flex justify-between text-xs font-bold mb-1">
            <span className="text-muted-foreground uppercase tracking-wider text-[10px]">Budget Utilization</span>
            <span className={overallPercent > 100 ? 'text-red-500 font-extrabold' : 'text-foreground'}>
              {overallPercent}%
            </span>
          </div>
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${overallPercent > 100 ? 'bg-red-500' : overallPercent > 85 ? 'bg-amber-500' : 'bg-primary'}`}
              style={{ width: `${Math.min(100, overallPercent)}%` }}
            />
          </div>
        </div>

        {/* Primary Chart */}
        <div className="h-[185px] w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }} barSize={16} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
              <XAxis dataKey="category" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${currencyInfo.symbol}${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v}`}
              />
              <Tooltip content={<CustomTooltip fmt={fmt} />} />
              <Bar dataKey="Budget" fill="hsl(var(--primary))" fillOpacity={0.25} radius={[4, 4, 0, 0]} name="Budget" />
              <Bar dataKey="Spent" radius={[4, 4, 0, 0]} name="Spent">
                {chartData.map((entry, i) => (
                  <Cell key={`cell-${i}`} fill={entry.overBudget ? '#ef4444' : '#10b981'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Over-Budget Categories Alert */}
        <div className="pt-2 border-t border-border/30 shrink-0">
          {overBudgetCategories.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {overBudgetCategories.map((c) => (
                <span
                  key={c.category}
                  className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-red-500/10 text-red-600 border border-red-500/20"
                >
                  <AlertTriangle className="h-3 w-3" />
                  {c.category}: +{fmt(c.spent - c.budget)}
                </span>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5" />
              All budgets within allocated limits.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

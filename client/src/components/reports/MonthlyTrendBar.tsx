import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend,
} from 'recharts';
import { useCurrency } from '@/context/CurrencyContext';
import { type MonthlyTrendData } from '@/services/reportService';

// Frontend-local copy of the color map (can't import from server)
const CATEGORY_COLORS: Record<string, string> = {
  'Food & Dining': '#f97316', 'Groceries': '#f59e0b',
  'Transportation': '#3b82f6', 'Shopping': '#a855f7',
  'Entertainment': '#6366f1', 'Healthcare': '#ef4444',
  'Bills & Utilities': '#eab308', 'Education': '#14b8a6',
  'Travel': '#06b6d4', 'Personal Care': '#10b981',
  'Housing & Rent': '#f97316', 'General': '#64748b',
};
const DEFAULT_COLORS = ['#8b5cf6','#3b82f6','#f97316','#10b981','#ef4444','#06b6d4','#eab308','#a855f7','#f472b6','#22c55e'];
function catColor(cat: string, idx: number) {
  return CATEGORY_COLORS[cat] ?? DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
}

interface MonthlyTrendBarProps {
  data: MonthlyTrendData;
}

function CustomTooltip({ active, payload, label, fmt }: any) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s: number, p: any) => s + (p.value ?? 0), 0);
  return (
    <div className="bg-card border border-border/60 rounded-2xl shadow-xl p-4 min-w-[180px]">
      <p className="text-xs font-bold text-muted-foreground mb-3">{label}</p>
      <div className="space-y-1.5">
        {payload.map((p: any) => (
          <div key={p.dataKey} className="flex justify-between gap-4 text-xs font-semibold">
            <span style={{ color: p.fill }}>{p.dataKey}</span>
            <span>{fmt(p.value)}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-border/40 mt-2 pt-2 flex justify-between text-xs font-bold">
        <span>Total</span><span>{fmt(total)}</span>
      </div>
    </div>
  );
}

export default function MonthlyTrendBar({ data }: MonthlyTrendBarProps) {
  const { format: fmt, currencyInfo } = useCurrency();

  if (!data?.data?.length) {
    return (
      <Card className="rounded-2xl border-border/50">
        <CardHeader>
          <CardTitle className="text-base font-extrabold">Spending by Category — Monthly</CardTitle>
          <CardDescription>Track how each category evolves month over month</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64 text-muted-foreground text-sm font-medium">
          No expense data in this period.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-extrabold">Spending by Category — Monthly</CardTitle>
        <CardDescription>Stacked expenses per month — see how habits evolve</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${currencyInfo.symbol}${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v}`}
              />
              <Tooltip content={<CustomTooltip fmt={fmt} />} />
              <Legend formatter={(val) => <span className="text-xs font-semibold">{val}</span>} />
              {data.categories.map((cat, i) => (
                <Bar
                  key={cat}
                  dataKey={cat}
                  stackId="a"
                  fill={catColor(cat, i)}
                  radius={i === data.categories.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

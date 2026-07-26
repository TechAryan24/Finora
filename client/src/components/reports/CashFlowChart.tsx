import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
} from 'recharts';
import { useCurrency } from '@/context/CurrencyContext';
import { type CashFlowPoint } from '@/services/reportService';
import { format, parseISO } from 'date-fns';

interface CashFlowChartProps {
  data: CashFlowPoint[];
  granularity: 'daily' | 'weekly' | 'monthly';
  onGranularityChange: (g: 'daily' | 'weekly' | 'monthly') => void;
}

function formatDateLabel(dateStr: string, granularity: 'daily' | 'weekly' | 'monthly') {
  try {
    const d = parseISO(dateStr.length === 7 ? dateStr + '-01' : dateStr);
    if (granularity === 'monthly') return format(d, 'MMM yy');
    if (granularity === 'weekly') return format(d, 'MMM d');
    return format(d, 'MMM d');
  } catch {
    return dateStr;
  }
}

function CustomTooltip({ active, payload, label, fmt, granularity }: any) {
  if (!active || !payload?.length) return null;
  const income = payload.find((p: any) => p.dataKey === 'income')?.value ?? 0;
  const expense = payload.find((p: any) => p.dataKey === 'expense')?.value ?? 0;
  const net = payload.find((p: any) => p.dataKey === 'net')?.value ?? 0;
  const count = payload[0]?.payload?.count ?? 0;

  return (
    <div className="bg-card border border-border/60 rounded-2xl shadow-xl p-4 min-w-[180px]">
      <p className="text-xs font-bold text-muted-foreground mb-3">
        {formatDateLabel(label, granularity)}
      </p>
      <div className="space-y-1.5">
        <div className="flex justify-between gap-4 text-xs font-semibold">
          <span className="text-emerald-500">Income</span>
          <span>{fmt(income)}</span>
        </div>
        <div className="flex justify-between gap-4 text-xs font-semibold">
          <span className="text-red-500">Expense</span>
          <span>{fmt(expense)}</span>
        </div>
        <div className="border-t border-border/40 mt-2 pt-2 flex justify-between gap-4 text-xs font-bold">
          <span className={net >= 0 ? 'text-primary' : 'text-red-500'}>Net</span>
          <span className={net >= 0 ? 'text-primary' : 'text-red-500'}>{fmt(net)}</span>
        </div>
        <div className="flex justify-between gap-4 text-[11px] text-muted-foreground">
          <span>Transactions</span>
          <span>{count}</span>
        </div>
      </div>
    </div>
  );
}

const GRANULARITIES: { label: string; value: 'daily' | 'weekly' | 'monthly' }[] = [
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
];

export default function CashFlowChart({ data, granularity, onGranularityChange }: CashFlowChartProps) {
  const { format: fmt, currencyInfo } = useCurrency();

  if (data.length === 0) {
    return (
      <Card className="rounded-2xl border-border/50 h-full flex flex-col justify-between">
        <CardHeader>
          <CardTitle className="text-base font-extrabold">Cash Flow Trend</CardTitle>
          <CardDescription>Income vs expenses over time</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center flex-1 min-h-[260px] text-muted-foreground text-sm font-medium">
          No transactions in this period.
        </CardContent>
      </Card>
    );
  }

  const tickFormatter = (val: string) => formatDateLabel(val, granularity);

  return (
    <Card className="rounded-2xl border-border/50 h-full flex flex-col justify-between">
      <CardHeader className="flex flex-row items-start justify-between pb-2 gap-2">
        <div>
          <CardTitle className="text-base font-extrabold">Cash Flow Trend</CardTitle>
          <CardDescription>Income vs expenses over time</CardDescription>
        </div>
        <div className="flex gap-1 shrink-0">
          {GRANULARITIES.map((g) => (
            <Button
              key={g.value}
              variant={granularity === g.value ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onGranularityChange(g.value)}
              className={`h-7 px-2.5 text-xs font-bold rounded-full ${granularity === g.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
            >
              {g.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-end pt-2">
        <div className="h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
              <XAxis
                dataKey="date"
                tickFormatter={tickFormatter}
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${currencyInfo.symbol}${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v}`}
              />
              <Tooltip content={<CustomTooltip fmt={fmt} granularity={granularity} />} />
              <Legend
                formatter={(value) => <span className="text-xs font-semibold capitalize">{value}</span>}
              />
              <Area type="monotone" dataKey="income" stroke="#22c55e" strokeWidth={2.5} fill="url(#incomeGrad)" dot={false} activeDot={{ r: 5 }} />
              <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2.5} fill="url(#expenseGrad)" dot={false} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="net" stroke="hsl(var(--primary))" strokeWidth={2} strokeDasharray="6 3" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { useCurrency } from '@/context/CurrencyContext';
import { type CategoryBreakdownItem } from '@/services/reportService';
import { type ReportFilters } from '@/services/reportService';

interface CategoryDonutProps {
  data: CategoryBreakdownItem[];
  type: 'EXPENSE' | 'INCOME';
  filters: ReportFilters;
  title?: string;
  description?: string;
}

function CustomTooltip({ active, payload, fmt }: any) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-card border border-border/60 rounded-2xl shadow-xl p-3 min-w-[160px]">
      <p className="text-xs font-bold mb-2">{item.category}</p>
      <p className="text-sm font-extrabold">{fmt(item.amount)}</p>
      <p className="text-xs text-muted-foreground font-semibold">{item.percentage}% of total</p>
      <p className="text-[11px] text-muted-foreground mt-1">{item.count} transactions</p>
    </div>
  );
}

export default function CategoryDonut({ data, type, filters, title, description }: CategoryDonutProps) {
  const { format: fmt } = useCurrency();
  const navigate = useNavigate();

  const handleSliceClick = (entry: CategoryBreakdownItem) => {
    navigate(`/transactions?category=${encodeURIComponent(entry.category)}&startDate=${filters.startDate}&endDate=${filters.endDate}`);
  };

  const defaultTitle = type === 'EXPENSE' ? 'Expense Breakdown' : 'Income Breakdown';
  const defaultDesc = type === 'EXPENSE'
    ? 'Where your money went by category'
    : 'Where your income came from';

  if (data.length === 0) {
    return (
      <Card className="rounded-2xl border-border/50 h-full flex flex-col justify-between">
        <CardHeader>
          <CardTitle className="text-base font-extrabold">{title ?? defaultTitle}</CardTitle>
          <CardDescription>{description ?? defaultDesc}</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center flex-1 min-h-[260px] text-muted-foreground text-sm font-medium">
          No {type.toLowerCase()} data in this period.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-border/50 h-full flex flex-col justify-between">
      <CardHeader className="pb-1">
        <CardTitle className="text-base font-extrabold">{title ?? defaultTitle}</CardTitle>
        <CardDescription>{description ?? defaultDesc}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between space-y-3 pt-1">
        {/* Pie Chart display */}
        <div className="h-[155px] w-full shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={68}
                paddingAngle={3}
                dataKey="amount"
                nameKey="category"
                onClick={(entry) => handleSliceClick(entry as any)}
                style={{ cursor: 'pointer' }}
              >
                {data.map((entry, i) => (
                  <Cell
                    key={`cell-${i}`}
                    fill={entry.color}
                    stroke="transparent"
                    className="hover:opacity-80 transition-opacity"
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip fmt={fmt} />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend List */}
        <div className="space-y-1 overflow-y-auto max-h-[125px] pr-1 scrollbar-thin">
          {data.slice(0, 6).map((item) => (
            <button
              key={item.category}
              onClick={() => handleSliceClick(item)}
              className="flex items-center gap-2 w-full text-left hover:bg-muted/50 rounded-lg px-2 py-0.5 transition-colors group"
            >
              <div
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs font-semibold text-foreground flex-1 truncate group-hover:text-primary transition-colors">
                {item.category}
              </span>
              <span className="text-xs font-bold text-foreground shrink-0">{fmt(item.amount)}</span>
              <span className="text-[11px] text-muted-foreground font-medium shrink-0 w-8 text-right">
                {item.percentage}%
              </span>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

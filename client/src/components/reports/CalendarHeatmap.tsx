import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { format, parseISO, eachDayOfInterval, startOfMonth, endOfMonth, getDay } from 'date-fns';
import { useCurrency } from '@/context/CurrencyContext';
import { type HeatmapDay } from '@/services/reportService';

interface CalendarHeatmapProps {
  data: HeatmapDay[];
  startDate: string;
  endDate: string;
}

function getIntensity(expense: number, maxExpense: number): number {
  if (maxExpense === 0 || expense === 0) return 0;
  return Math.ceil((expense / maxExpense) * 4);
}

const INTENSITY_CLASSES = [
  'bg-muted/40',
  'bg-primary/20',
  'bg-primary/40',
  'bg-primary/65',
  'bg-primary',
];

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarHeatmap({ data, startDate, endDate }: CalendarHeatmapProps) {
  const { format: fmt } = useCurrency();
  const [tooltip, setTooltip] = useState<{ day: HeatmapDay; x: number; y: number } | null>(null);

  // Build lookup by date string
  const dayMap = new Map<string, HeatmapDay>();
  for (const d of data) dayMap.set(d.date, d);

  // Max expense for intensity scale
  const maxExpense = Math.max(...data.map((d) => d.expense), 0.01);

  // Generate months to display (up to 3 months in the range)
  let rangeStart: Date, rangeEnd: Date;
  try {
    rangeStart = startOfMonth(parseISO(startDate));
    rangeEnd = endOfMonth(parseISO(endDate));
  } catch {
    rangeStart = startOfMonth(new Date());
    rangeEnd = endOfMonth(new Date());
  }

  // Show at most 2 months
  const months: Date[] = [];
  const cursor = new Date(rangeStart);
  while (cursor <= rangeEnd && months.length < 2) {
    months.push(new Date(cursor));
    cursor.setMonth(cursor.getMonth() + 1);
  }

  return (
    <Card className="rounded-2xl border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-extrabold">Daily Spending Heatmap</CardTitle>
        <CardDescription>Darker = higher spending day · hover for details</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-muted-foreground text-sm font-medium">
            No data in this period.
          </div>
        ) : (
          <div className="space-y-6 relative">
            {months.map((monthStart) => {
              const monthEnd = endOfMonth(monthStart);
              const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
              const firstDayOfWeek = getDay(monthStart);

              return (
                <div key={monthStart.toISOString()}>
                  <p className="text-xs font-bold text-muted-foreground mb-2">
                    {format(monthStart, 'MMMM yyyy')}
                  </p>
                  {/* Day labels */}
                  <div className="grid grid-cols-7 gap-1 mb-1">
                    {DAY_LABELS.map((d) => (
                      <div key={d} className="text-center text-[10px] font-bold text-muted-foreground">{d}</div>
                    ))}
                  </div>
                  {/* Calendar grid */}
                  <div className="grid grid-cols-7 gap-1">
                    {/* Offset for first day */}
                    {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                      <div key={`offset-${i}`} />
                    ))}
                    {days.map((day) => {
                      const key = format(day, 'yyyy-MM-dd');
                      const entry = dayMap.get(key);
                      const intensity = getIntensity(entry?.expense ?? 0, maxExpense);
                      const isToday = key === format(new Date(), 'yyyy-MM-dd');

                      return (
                        <div
                          key={key}
                          className={`relative aspect-square rounded-md flex items-center justify-center cursor-default transition-all hover:scale-110 hover:z-10 ${INTENSITY_CLASSES[intensity]} ${isToday ? 'ring-2 ring-primary ring-offset-1' : ''}`}
                          onMouseEnter={(e) => {
                            if (!entry) return;
                            setTooltip({
                              day: entry,
                              x: e.currentTarget.getBoundingClientRect().left,
                              y: e.currentTarget.getBoundingClientRect().top,
                            });
                          }}
                          onMouseLeave={() => setTooltip(null)}
                        >
                          <span className={`text-[10px] font-bold ${intensity >= 3 ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
                            {format(day, 'd')}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Floating tooltip */}
            {tooltip && (
              <div className="fixed z-50 bg-card border border-border/60 rounded-xl shadow-xl p-3 pointer-events-none text-xs min-w-[150px]"
                style={{ top: tooltip.y - 130, left: tooltip.x }}>
                <p className="font-bold mb-2">{tooltip.day.date}</p>
                <div className="space-y-1">
                  <div className="flex justify-between gap-3 text-emerald-500 font-semibold">
                    <span>Income</span><span>{fmt(tooltip.day.income)}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-red-500 font-semibold">
                    <span>Expense</span><span>{fmt(tooltip.day.expense)}</span>
                  </div>
                  <div className="flex justify-between gap-3 font-bold border-t border-border/40 pt-1 mt-1">
                    <span>Transactions</span><span>{tooltip.day.count}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Legend */}
            <div className="flex items-center gap-2 justify-end mt-2">
              <span className="text-[10px] text-muted-foreground font-medium">Low</span>
              {INTENSITY_CLASSES.map((cls, i) => (
                <div key={i} className={`w-4 h-4 rounded-sm ${cls}`} />
              ))}
              <span className="text-[10px] text-muted-foreground font-medium">High</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

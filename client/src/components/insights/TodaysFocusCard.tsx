import { motion } from 'framer-motion';
import { Pin, ArrowRight, TrendingDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCurrency } from '@/context/CurrencyContext';
import type { TodaysFocusData } from '@/types/insightsTypes';

interface TodaysFocusCardProps {
  focus: TodaysFocusData;
  onActionClick: () => void;
}

export function TodaysFocusCard({ focus, onActionClick }: TodaysFocusCardProps) {
  const { format } = useCurrency();

  if (!focus) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="p-5 sm:p-6 rounded-3xl bg-card border-2 border-primary/30 shadow-md relative overflow-hidden group hover:border-primary/50 transition-all"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left Side: Icon & Title & Description */}
        <div className="flex items-start gap-4 min-w-0">
          <div className="p-3 rounded-2xl bg-primary/10 text-primary shrink-0 group-hover:scale-105 transition-transform">
            <Pin className="h-5 w-5" />
          </div>
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                📌 Today's Focus
              </span>
              {focus?.category && (
                <Badge variant="secondary" className="text-[10px] font-bold rounded-md px-2 py-0.5">
                  {focus.category}
                </Badge>
              )}
            </div>

            <h3 className="text-lg font-extrabold text-foreground tracking-tight">
              {focus?.title || 'Daily Financial Focus'}
            </h3>
            <p className="text-xs font-medium text-muted-foreground leading-relaxed max-w-xl">
              {focus?.description || 'Track your daily transactions to stay within budget.'}
            </p>
          </div>
        </div>

        {/* Right Side: Potential Savings & Action Button */}
        <div className="flex items-center gap-4 shrink-0 justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-border/40">
          {focus.potentialSavings && focus.potentialSavings > 0 && (
            <div className="text-left sm:text-right">
              <span className="text-[11px] font-extrabold uppercase text-muted-foreground block tracking-wider">
                Potential Saving
              </span>
              <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <TrendingDown className="h-4 w-4" />
                {format(focus.potentialSavings)}
              </span>
            </div>
          )}

          <Button
            onClick={onActionClick}
            className="rounded-xl font-bold bg-primary text-primary-foreground gap-1.5 h-10 px-5 text-xs shadow-sm hover:shadow-md transition-all shrink-0"
          >
            <span>{focus.actionText}</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

import { motion } from 'framer-motion';
import { Target, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCurrency } from '@/context/CurrencyContext';
import type { SavingsGoalData } from '@/types/insightsTypes';

interface SavingsProgressCardProps {
  goal: SavingsGoalData;
  onManageBudgets?: () => void;
}

export function SavingsProgressCard({ goal, onManageBudgets }: SavingsProgressCardProps) {
  const { format } = useCurrency();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="p-5 sm:p-6 rounded-3xl bg-card border border-border/60 shadow-sm space-y-4 flex flex-col justify-between"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-500 shrink-0">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-foreground tracking-tight">
                🎯 {goal.goalName} ({goal.targetMonth})
              </h4>
              <p className="text-xs font-medium text-muted-foreground">
                {format(goal.currentAmount)} of {format(goal.targetAmount)} saved
              </p>
            </div>
          </div>

          <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {goal.percentage}%
          </span>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-3 w-full bg-muted rounded-full overflow-hidden p-0.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, goal.percentage)}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground pt-1">
            <span>{format(goal.currentAmount)} saved</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
              {format(goal.remainingAmount)} left to goal
            </span>
          </div>
        </div>
      </div>

      {onManageBudgets && (
        <div className="pt-2 flex justify-end">
          <Button
            onClick={onManageBudgets}
            variant="ghost"
            className="rounded-xl font-bold text-xs h-9 px-3 hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 gap-1.5"
          >
            <span>Manage Budgets</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </motion.div>
  );
}

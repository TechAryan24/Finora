import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit2, Trash2, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCurrency } from '@/context/CurrencyContext';
import { type BudgetMetrics } from '@/services/budgetService';

interface CategoryBudgetListProps {
  budgets: BudgetMetrics[];
  onAddClick: () => void;
  onEditClick: (budget: BudgetMetrics) => void;
  onDeleteClick: (budget: BudgetMetrics) => void;
}

export default function CategoryBudgetList({
  budgets,
  onAddClick,
  onEditClick,
  onDeleteClick,
}: CategoryBudgetListProps) {
  const { format } = useCurrency();

  return (
    <Card className="border-border/60 rounded-2xl bg-card shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-border/40">
        <div>
          <CardTitle className="text-lg font-bold text-foreground">Category Budgets</CardTitle>
          <p className="text-xs text-muted-foreground font-medium mt-0.5">
            {budgets.length} {budgets.length === 1 ? 'category' : 'categories'} configured for this period.
          </p>
        </div>
        <Button
          onClick={onAddClick}
          size="sm"
          className="gap-1.5 rounded-xl font-bold bg-primary text-primary-foreground text-xs"
        >
          <Plus className="h-4 w-4" /> Add Category Budget
        </Button>
      </CardHeader>

      <CardContent className="p-0 divide-y divide-border/40">
        {budgets.length > 0 ? (
          budgets.map((b) => {
            const isExceeded = b.status === 'EXCEEDED' || (b.limit > 0 && b.spent >= b.limit);
            const isWarning = b.status === 'WARNING' || (b.percentUsed >= 80 && b.percentUsed < 100);
            const exceededAmount = b.spent - b.limit;

            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 hover:bg-muted/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
              >
                {/* Category Name & Spent/Limit Info */}
                <div className="sm:w-1/3 space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-foreground truncate">{b.category}</span>
                    {isExceeded && (
                      <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/30 text-[10px] font-extrabold px-2 py-0">
                        Exceeded
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-muted-foreground">
                    <span className="text-foreground font-bold">{format(b.spent)}</span> / {format(b.limit)}
                  </p>
                </div>

                {/* Progress Bar & Status Text */}
                <div className="flex-1 max-w-md space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-muted-foreground text-[11px]">Usage</span>
                    <span className={`text-[11px] font-bold ${
                      isExceeded ? 'text-red-500' : isWarning ? 'text-orange-500' : 'text-foreground'
                    }`}>
                      {isExceeded && b.limit > 0
                        ? `Exceeded by ${format(exceededAmount)}`
                        : `${b.percentUsed}%`}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isExceeded ? 'bg-red-500' : isWarning ? 'bg-orange-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(b.percentUsed, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1 shrink-0 self-end sm:self-center opacity-80 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEditClick(b)}
                    className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-lg"
                    title="Edit Limit"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDeleteClick(b)}
                    className="h-8 w-8 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-lg"
                    title="Delete Category Budget"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="p-8 text-center text-muted-foreground text-sm font-semibold space-y-3">
            <p>No category budgets defined for this month.</p>
            <Button
              onClick={onAddClick}
              variant="outline"
              size="sm"
              className="gap-1.5 rounded-xl font-bold"
            >
              <Plus className="h-4 w-4" /> Add First Category Budget
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

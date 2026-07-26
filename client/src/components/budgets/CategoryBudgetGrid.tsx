import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  PlusCircle,
  AlertCircle,
  AlertTriangle,
  ShieldCheck,
  Utensils,
  Car,
  ShoppingBag,
  Film,
  HeartPulse,
  Receipt,
  GraduationCap,
  Plane,
  User,
  Home,
  Layers,
  Pencil,
  Trash2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useCurrency } from '@/context/CurrencyContext';
import { type BudgetMetrics } from '@/services/budgetService';

interface CategoryBudgetGridProps {
  budgets: BudgetMetrics[];
  onAddClick: () => void;
  onEditClick: (budget: BudgetMetrics) => void;
  onDeleteClick: (budget: BudgetMetrics) => void;
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Food & Dining':
    case 'Groceries': return <Utensils className="h-5 w-5 text-pink-500" />;
    case 'Transportation': return <Car className="h-5 w-5 text-blue-500" />;
    case 'Shopping': return <ShoppingBag className="h-5 w-5 text-purple-500" />;
    case 'Entertainment': return <Film className="h-5 w-5 text-indigo-500" />;
    case 'Healthcare': return <HeartPulse className="h-5 w-5 text-red-500" />;
    case 'Bills & Utilities': return <Receipt className="h-5 w-5 text-amber-500" />;
    case 'Education': return <GraduationCap className="h-5 w-5 text-teal-500" />;
    case 'Travel': return <Plane className="h-5 w-5 text-cyan-500" />;
    case 'Personal Care': return <User className="h-5 w-5 text-emerald-500" />;
    case 'Housing & Rent': return <Home className="h-5 w-5 text-orange-500" />;
    default: return <Layers className="h-5 w-5 text-slate-500" />;
  }
};

const getStatusColor = (percent: number) => {
  if (percent > 100) return 'bg-red-500';
  if (percent >= 80) return 'bg-orange-500';
  if (percent >= 60) return 'bg-yellow-500';
  return 'bg-emerald-500';
};

const getStatusBadge = (status: 'SAFE' | 'WARNING' | 'EXCEEDED', percent: number, limit: number) => {
  if (limit === 0) {
    return (
      <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30 font-bold px-2.5 py-0.5 text-[11px] rounded-full shrink-0">
        No limit set
      </Badge>
    );
  }
  if (status === 'EXCEEDED' || percent > 100) {
    return (
      <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/30 font-bold px-3 py-1 gap-1 rounded-full shrink-0 text-[11px]">
        <AlertCircle className="h-3 w-3" /> Exceeded
      </Badge>
    );
  }
  if (status === 'WARNING' || percent >= 80) {
    return (
      <Badge variant="outline" className="bg-orange-500/10 text-orange-600 border-orange-500/30 font-bold px-3 py-1 gap-1 rounded-full shrink-0 text-[11px]">
        <AlertTriangle className="h-3 w-3" /> Warning
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-bold px-3 py-1 gap-1 rounded-full shrink-0 text-[11px]">
      <ShieldCheck className="h-3 w-3" /> Safe ({percent}%)
    </Badge>
  );
};

export default function CategoryBudgetGrid({
  budgets,
  onAddClick,
  onEditClick,
  onDeleteClick,
}: CategoryBudgetGridProps) {
  const { format } = useCurrency();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold tracking-tight">Category Budgets</h3>
        <span className="text-xs font-semibold text-muted-foreground">
          {budgets.length} active {budgets.length === 1 ? 'category' : 'categories'}
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {budgets.map((budget) => {
          const isDanger = budget.status === 'EXCEEDED';
          const progressColor = getStatusColor(budget.percentUsed);
          const isUnassigned = budget.id.startsWith('unassigned-');

          return (
            <motion.div key={budget.id} whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300 }}>
              <Card className="hover:shadow-xl transition-all duration-300 group border-border/60 bg-card rounded-2xl overflow-hidden flex flex-col justify-between h-full">
                <CardHeader className="flex flex-row items-center justify-between pb-2 gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-3 rounded-2xl bg-muted/50 border border-border/40 shrink-0">
                      {getCategoryIcon(budget.category)}
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-base font-extrabold truncate">{budget.category}</CardTitle>
                      <CardDescription className="text-xs font-semibold text-muted-foreground">
                        {budget.limit > 0 ? `${format(budget.limit)} monthly limit` : 'No budget set yet'}
                      </CardDescription>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {getStatusBadge(budget.status, budget.percentUsed, budget.limit)}
                  </div>
                </CardHeader>

                <CardContent className="mt-4 space-y-4">
                  <div className="flex justify-between items-baseline text-sm tracking-tight font-extrabold">
                    <span className={isDanger ? 'text-red-500' : 'text-foreground'}>
                      {format(budget.spent)} <span className="text-xs text-muted-foreground font-normal">spent</span>
                    </span>
                    <span className={`text-xs font-bold ${isDanger ? 'text-red-500' : 'text-muted-foreground'}`}>
                      {budget.limit > 0
                        ? (budget.remaining >= 0
                            ? `${format(budget.remaining)} left`
                            : `Exceeded by ${format(Math.abs(budget.remaining))}`)
                        : `${format(budget.spent)} unbudgeted`}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="h-2.5 w-full bg-muted/60 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(budget.percentUsed, 100)}%` }}
                      transition={{ duration: 1, ease: 'easeOut', delay: 0.1 }}
                      className={`h-full ${progressColor}`}
                    />
                  </div>

                  {/* Actions Footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-border/30">
                    <p className="text-[11px] font-bold text-muted-foreground">
                      {budget.limit > 0 ? `${budget.percentUsed}% of limit reached` : 'No spending target set'}
                    </p>

                    <div className="flex items-center gap-1">
                      {/* Delete button – only for real DB rows (not unassigned-*) */}
                      {!isUnassigned && (
                        <Button
                          onClick={() => onDeleteClick(budget)}
                          variant="ghost"
                          size="sm"
                          className="p-1.5 h-auto text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Delete category budget"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}

                      {/* Edit / Set Target button */}
                      <Button
                        onClick={() => onEditClick(budget)}
                        variant="ghost"
                        size="sm"
                        className="p-1.5 h-auto text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors gap-1"
                        title={budget.limit > 0 ? 'Edit budget limit' : 'Set spending target'}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span className="text-xs font-bold">
                          {budget.limit > 0 ? 'Edit' : 'Set Target'}
                        </span>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}

        {/* Empty Add New Card */}
        <Card
          onClick={onAddClick}
          className="border-dashed border-2 hover:border-primary/50 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[220px] text-muted-foreground hover:text-foreground group bg-muted/10 rounded-2xl"
        >
          <div className="p-4 rounded-full border border-border group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors mb-3 bg-background shadow-sm">
            <PlusCircle className="h-6 w-6" />
          </div>
          <p className="font-extrabold text-sm">Add Category Budget</p>
          <p className="text-xs text-center px-6 mt-1 text-muted-foreground font-medium">
            Set a spending target for food, transportation, shopping, etc.
          </p>
        </Card>
      </div>
    </div>
  );
}

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, AlertTriangle, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCurrency } from '@/context/CurrencyContext';
import { type MonthlyOverview } from '@/services/budgetService';

interface BudgetSummaryCardProps {
  overview: MonthlyOverview | null;
  selectedMonth: string;
  activeAccountName?: string;
}

const getStatusBadge = (status: 'SAFE' | 'WARNING' | 'EXCEEDED', percent: number) => {
  if (status === 'EXCEEDED' || percent > 100) {
    return (
      <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/30 font-bold px-3 py-1 gap-1 rounded-full text-xs">
        <AlertCircle className="h-3.5 w-3.5" /> Exceeded
      </Badge>
    );
  }
  if (status === 'WARNING' || percent >= 80) {
    return (
      <Badge variant="outline" className="bg-orange-500/10 text-orange-600 border-orange-500/30 font-bold px-3 py-1 gap-1 rounded-full text-xs">
        <AlertTriangle className="h-3.5 w-3.5" /> Warning ({percent}%)
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-bold px-3 py-1 gap-1 rounded-full text-xs">
      <ShieldCheck className="h-3.5 w-3.5" /> Safe ({percent}%)
    </Badge>
  );
};

export default function BudgetSummaryCard({
  overview,
  selectedMonth,
  activeAccountName,
}: BudgetSummaryCardProps) {
  const { format } = useCurrency();

  const totalAmount = overview?.totalAmount || 0;
  const totalSpent = overview?.totalSpent || 0;
  const remaining = overview?.totalRemaining || 0;
  const usagePct = overview?.overallPercent || 0;
  const status = overview?.status || 'SAFE';

  return (
    <Card className="border-border/60 rounded-2xl bg-card shadow-sm overflow-hidden">
      <CardContent className="p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold text-foreground tracking-tight">{selectedMonth} Budget</h3>
            {activeAccountName && (
              <p className="text-xs font-semibold text-muted-foreground mt-0.5">Account: {activeAccountName}</p>
            )}
          </div>
          <div>{getStatusBadge(status, usagePct)}</div>
        </div>

        {/* Core Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-muted/30 border border-border/40">
          <div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Budget</span>
            <p className="text-xl font-bold text-foreground mt-1">{format(totalAmount)}</p>
          </div>
          <div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Spent</span>
            <p className="text-xl font-bold text-foreground mt-1">{format(totalSpent)}</p>
          </div>
          <div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Remaining</span>
            <p className={`text-xl font-bold mt-1 ${remaining < 0 ? 'text-red-500' : 'text-emerald-500'}`}>
              {format(remaining)}
            </p>
          </div>
          <div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Usage</span>
            <p className="text-xl font-bold text-foreground mt-1">{usagePct}%</p>
          </div>
        </div>

        {/* Clean Linear Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(usagePct, 100)}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className={`h-full rounded-full ${
                usagePct > 100 ? 'bg-red-500' : usagePct >= 80 ? 'bg-orange-500' : 'bg-emerald-500'
              }`}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

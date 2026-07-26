import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowUpRight, ArrowDownRight, ArrowRight, Receipt } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { type LargestTransaction } from '@/services/reportService';
import { format } from 'date-fns';

const CATEGORY_COLORS: Record<string, string> = {
  'Food & Dining': '#f97316', 'Groceries': '#f59e0b',
  'Transportation': '#3b82f6', 'Shopping': '#a855f7',
  'Entertainment': '#6366f1', 'Healthcare': '#ef4444',
  'Bills & Utilities': '#eab308', 'Education': '#14b8a6',
  'Travel': '#06b6d4', 'Personal Care': '#10b981',
  'Housing & Rent': '#f97316', 'Salary': '#22c55e',
  'General': '#64748b',
};
const DEFAULT_COLORS = ['#8b5cf6','#3b82f6','#f97316','#10b981','#ef4444'];
function catColor(cat: string, i: number) {
  return CATEGORY_COLORS[cat] ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length];
}

interface LargestTransactionsProps {
  data: LargestTransaction[];
  totalCount?: number;
}

export default function LargestTransactions({ data, totalCount }: LargestTransactionsProps) {
  const { format: fmt } = useCurrency();
  const navigate = useNavigate();

  // Cap at top 5 for executive snapshot
  const top5Data = data.slice(0, 5);

  if (top5Data.length === 0) {
    return (
      <Card className="rounded-2xl border-border/50 h-full flex flex-col justify-between">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-extrabold flex items-center gap-2">
              <Receipt className="h-4 w-4 text-primary" />
              Transaction Snapshot
            </CardTitle>
            <Link
              to="/transactions"
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <CardDescription>Top largest transactions in this period</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center flex-1 min-h-[280px] text-muted-foreground text-sm font-medium">
          No transactions found for this period.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-border/50 h-full flex flex-col justify-between">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-extrabold flex items-center gap-2">
            <Receipt className="h-4 w-4 text-primary" />
            Transaction Snapshot
          </CardTitle>
          <Link
            to="/transactions"
            className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
          >
            View All <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <CardDescription>
          Top 5 largest transactions {totalCount ? `out of ${totalCount} total` : ''}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-between space-y-2 pt-1">
        <div className="space-y-1.5 flex-1 flex flex-col justify-around">
          {top5Data.map((txn, i) => (
            <button
              key={txn.id}
              onClick={() => navigate(`/transactions`)}
              className="flex items-center gap-2.5 w-full text-left p-2 rounded-xl border border-border/30 hover:bg-muted/40 hover:border-border/60 transition-all group"
            >
              {/* Rank */}
              <div className="w-4 text-center text-[11px] font-extrabold text-muted-foreground shrink-0">
                #{i + 1}
              </div>

              {/* Icon / Initial */}
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-white text-[11px] font-bold"
                style={{ backgroundColor: catColor(txn.category, i) + '33', border: `1.5px solid ${catColor(txn.category, i)}44` }}
              >
                <span style={{ color: catColor(txn.category, i) }}>
                  {txn.merchant.charAt(0).toUpperCase()}
                </span>
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold truncate group-hover:text-primary transition-colors">
                  {txn.merchant}
                </p>
                <p className="text-[10px] text-muted-foreground font-semibold truncate">
                  {txn.category} · {format(new Date(txn.date), 'MMM d')}
                </p>
              </div>

              {/* Amount + type */}
              <div className="text-right shrink-0">
                <p className={`text-xs font-extrabold ${txn.type === 'INCOME' ? 'text-emerald-600' : 'text-foreground'}`}>
                  {txn.type === 'INCOME' ? '+' : ''}{fmt(txn.amount)}
                </p>
                <span className={`inline-flex items-center gap-0.5 text-[9px] font-bold ${txn.type === 'INCOME' ? 'text-emerald-500' : 'text-red-500'}`}>
                  {txn.type === 'INCOME'
                    ? <ArrowUpRight className="h-2.5 w-2.5" />
                    : <ArrowDownRight className="h-2.5 w-2.5" />}
                  {txn.type}
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="pt-2 border-t border-border/30 text-right shrink-0">
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
          >
            View All Transactions →
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

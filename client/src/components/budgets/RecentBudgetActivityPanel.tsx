import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Utensils, Car, ShoppingBag, Film, HeartPulse, Receipt, GraduationCap, Plane, User, Home, Layers } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';

interface RecentBudgetActivityPanelProps {
  activity: any[];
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

export default function RecentBudgetActivityPanel({ activity }: RecentBudgetActivityPanelProps) {
  const { format } = useCurrency();

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold tracking-tight">Recent Budget Activity</h3>

      <Card className="border-border/60 rounded-2xl bg-card shadow-sm overflow-hidden">
        <CardContent className="p-0">
          {activity.length > 0 ? (
            <div className="divide-y divide-border/40">
              {activity.map((tx) => (
                <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-muted">
                      {getCategoryIcon(tx.category)}
                    </div>
                    <div>
                      <p className="text-sm font-extrabold">{tx.merchant || tx.description || tx.category}</p>
                      <p className="text-xs text-muted-foreground font-medium">
                        {tx.category} • {tx.account?.name ? `${tx.account.name} • ` : ''}{new Date(tx.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="text-[10px] font-bold">
                      Expense Applied
                    </Badge>
                    <span className="font-extrabold text-sm text-foreground">
                      {format(-Math.abs(tx.amount))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground space-y-2">
              <Clock className="h-8 w-8 mx-auto opacity-50" />
              <p className="font-bold text-foreground">No recent budget transactions</p>
              <p className="text-xs">Expense transactions for selected scope will automatically record here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

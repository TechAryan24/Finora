import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { type BudgetAlert } from '@/services/budgetService';

interface BudgetAlertsPanelProps {
  alerts: BudgetAlert[];
  selectedMonth: string;
}

export default function BudgetAlertsPanel({ alerts, selectedMonth }: BudgetAlertsPanelProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold tracking-tight">Budget Alerts</h3>

      <div className="space-y-3">
        {alerts.length > 0 ? (
          alerts.map((alert) => (
            <Card
              key={alert.id}
              className={`border rounded-2xl shadow-sm ${
                alert.status === 'EXCEEDED'
                  ? 'bg-red-500/10 border-red-500/30'
                  : alert.status === 'WARNING'
                  ? 'bg-orange-500/10 border-orange-500/30'
                  : 'bg-emerald-500/10 border-emerald-500/30'
              }`}
            >
              <CardContent className="p-4 flex items-start gap-3">
                {alert.status === 'EXCEEDED' ? (
                  <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                ) : alert.status === 'WARNING' ? (
                  <AlertTriangle className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="text-sm font-extrabold">{alert.category} Budget</p>
                  <p className="text-xs font-semibold opacity-90">{alert.message}</p>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="border-border/60 rounded-2xl bg-card p-6 text-center text-muted-foreground">
            <ShieldCheck className="h-8 w-8 mx-auto opacity-50 mb-2 text-emerald-500" />
            <p className="font-bold text-foreground text-sm">All Budgets Healthy</p>
            <p className="text-xs">No active alerts for {selectedMonth}.</p>
          </Card>
        )}
      </div>
    </div>
  );
}

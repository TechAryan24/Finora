import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Zap, CheckCircle2 } from 'lucide-react';
import { type StatusBuckets } from '@/services/budgetService';

interface BudgetStatusBucketsProps {
  statusBuckets?: StatusBuckets | null;
}

export default function BudgetStatusBuckets({ statusBuckets }: BudgetStatusBucketsProps) {

  const exceeded = statusBuckets?.exceeded || [];
  const nearLimit = statusBuckets?.nearLimit || [];
  const healthy = statusBuckets?.healthy || [];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-foreground tracking-tight">Budget Status</h3>
      <div className="grid gap-4 md:grid-cols-3">
        {/* Over Budget Card */}
        <Card className="border-border/60 rounded-2xl bg-card shadow-sm border-red-500/30">
          <CardHeader className="bg-red-500/5 pb-3">
            <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-500" /> Over Budget ({exceeded.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-2.5">
            {exceeded.length > 0 ? (
              exceeded.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-muted/20 border border-border/40 text-xs">
                  <span className="font-bold text-foreground">{item.category}</span>
                  <span className="font-semibold text-red-500">{item.reason || `Exceeded`}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground font-medium py-2">No categories over budget.</p>
            )}
          </CardContent>
        </Card>

        {/* Near Limit Card */}
        <Card className="border-border/60 rounded-2xl bg-card shadow-sm border-amber-500/30">
          <CardHeader className="bg-amber-500/5 pb-3">
            <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-500" /> Near Limit ({nearLimit.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-2.5">
            {nearLimit.length > 0 ? (
              nearLimit.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-muted/20 border border-border/40 text-xs">
                  <span className="font-bold text-foreground">{item.category}</span>
                  <span className="font-semibold text-amber-500">{item.reason || `${item.percentUsed}% used`}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground font-medium py-2">No categories near limit.</p>
            )}
          </CardContent>
        </Card>

        {/* Healthy Card */}
        <Card className="border-border/60 rounded-2xl bg-card shadow-sm border-emerald-500/30">
          <CardHeader className="bg-emerald-500/5 pb-3">
            <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Healthy ({healthy.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-2.5">
            {healthy.length > 0 ? (
              healthy.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-muted/20 border border-border/40 text-xs">
                  <span className="font-bold text-foreground">{item.category}</span>
                  <span className="font-semibold text-emerald-600">{item.percentUsed}% used</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground font-medium py-2">No categories recorded.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

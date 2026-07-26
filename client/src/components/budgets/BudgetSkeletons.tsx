import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function BudgetSummarySkeleton() {
  return (
    <Card className="border-border/60 rounded-3xl bg-card shadow-md p-6 md:p-8">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <Skeleton className="w-[150px] h-[150px] rounded-full shrink-0" />
          <div className="space-y-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-10 w-44" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 w-full lg:w-auto text-center border-y lg:border-y-0 lg:border-x border-border/40 py-4 lg:py-0 lg:px-8">
          <div className="space-y-2">
            <Skeleton className="h-3 w-16 mx-auto" />
            <Skeleton className="h-7 w-20 mx-auto" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-16 mx-auto" />
            <Skeleton className="h-7 w-20 mx-auto" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-16 mx-auto" />
            <Skeleton className="h-7 w-20 mx-auto" />
          </div>
        </div>

        <div className="w-full lg:w-72 space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-3 w-full rounded-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    </Card>
  );
}

export function CategoryGridSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="border-border/60 bg-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="h-12 w-12 rounded-2xl" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-28" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
          <div className="space-y-2 pt-2">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-2.5 w-full rounded-full" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function ActivitySkeleton() {
  return (
    <Card className="border-border/60 rounded-2xl bg-card p-4 space-y-3">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-xl" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-5 w-16" />
        </div>
      ))}
    </Card>
  );
}

export function InsightsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="p-4 rounded-2xl bg-card border border-border/50 space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 w-full" />
        </Card>
      ))}
    </div>
  );
}

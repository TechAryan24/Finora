// Skeleton loader components for every report widget

export function KpiSkeleton() {
  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-border/50 bg-card p-5 space-y-3 animate-pulse">
          <div className="flex justify-between items-center">
            <div className="h-3 w-24 bg-muted rounded-full" />
            <div className="h-8 w-8 bg-muted rounded-full" />
          </div>
          <div className="h-7 w-32 bg-muted rounded-lg" />
          <div className="h-5 w-20 bg-muted rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ height = 300 }: { height?: number }) {
  return (
    <div className="rounded-2xl border border-border/50 bg-card p-5 animate-pulse">
      <div className="h-4 w-40 bg-muted rounded-full mb-2" />
      <div className="h-3 w-56 bg-muted rounded-full mb-5" />
      <div
        className="bg-muted rounded-xl w-full"
        style={{ height: `${height}px` }}
      />
    </div>
  );
}

export function DonutSkeleton() {
  return (
    <div className="rounded-2xl border border-border/50 bg-card p-5 animate-pulse">
      <div className="h-4 w-40 bg-muted rounded-full mb-2" />
      <div className="h-3 w-56 bg-muted rounded-full mb-5" />
      <div className="flex flex-col items-center gap-4">
        <div className="h-44 w-44 bg-muted rounded-full" />
        <div className="w-full grid grid-cols-2 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="h-3 w-3 bg-muted rounded-full shrink-0" />
              <div className="h-3 flex-1 bg-muted rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-2xl border border-border/50 bg-card p-5 animate-pulse">
      <div className="h-4 w-48 bg-muted rounded-full mb-2" />
      <div className="h-3 w-64 bg-muted rounded-full mb-5" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-border/30">
            <div className="h-9 w-9 bg-muted rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-32 bg-muted rounded-full" />
              <div className="h-3 w-20 bg-muted rounded-full" />
            </div>
            <div className="h-4 w-16 bg-muted rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function InsightsSkeleton() {
  return (
    <div className="rounded-2xl border border-border/50 bg-card p-5 animate-pulse">
      <div className="h-4 w-40 bg-muted rounded-full mb-5" />
      <div className="grid gap-3 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border/30 p-4 space-y-2">
            <div className="h-3 w-20 bg-muted rounded-full" />
            <div className="h-3 w-full bg-muted rounded-full" />
            <div className="h-3 w-3/4 bg-muted rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function HeatmapSkeleton() {
  return (
    <div className="rounded-2xl border border-border/50 bg-card p-5 animate-pulse">
      <div className="h-4 w-40 bg-muted rounded-full mb-2" />
      <div className="h-3 w-56 bg-muted rounded-full mb-5" />
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 35 }).map((_, i) => (
          <div key={i} className="h-8 bg-muted rounded" />
        ))}
      </div>
    </div>
  );
}

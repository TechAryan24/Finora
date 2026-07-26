import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { CalendarDays, SlidersHorizontal } from 'lucide-react';
import { type Account } from '@/services/accountService';
import { type ReportFilters } from '@/services/reportService';

// ─── Date preset definitions ───────────────────────────────────────────────────

export interface DatePreset {
  label: string;
  value: string;
  getRange: () => { startDate: string; endDate: string };
}

const isoDate = (d: Date) => d.toISOString().split('T')[0];

export const DATE_PRESETS: DatePreset[] = [
  {
    label: 'Today',
    value: 'today',
    getRange: () => { const d = isoDate(new Date()); return { startDate: d, endDate: d }; },
  },
  {
    label: 'Last 7 Days',
    value: 'last_7',
    getRange: () => {
      const end = new Date(); const start = new Date(); start.setDate(start.getDate() - 6);
      return { startDate: isoDate(start), endDate: isoDate(end) };
    },
  },
  {
    label: 'This Month',
    value: 'this_month',
    getRange: () => {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return { startDate: isoDate(start), endDate: isoDate(end) };
    },
  },
  {
    label: 'Last Month',
    value: 'last_month',
    getRange: () => {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0);
      return { startDate: isoDate(start), endDate: isoDate(end) };
    },
  },
  {
    label: 'Last 3 Months',
    value: 'last_3',
    getRange: () => {
      const end = new Date(); const start = new Date(); start.setMonth(start.getMonth() - 3);
      return { startDate: isoDate(start), endDate: isoDate(end) };
    },
  },
  {
    label: 'Last 6 Months',
    value: 'last_6',
    getRange: () => {
      const end = new Date(); const start = new Date(); start.setMonth(start.getMonth() - 6);
      return { startDate: isoDate(start), endDate: isoDate(end) };
    },
  },
  {
    label: 'This Year',
    value: 'this_year',
    getRange: () => {
      const now = new Date();
      return {
        startDate: isoDate(new Date(now.getFullYear(), 0, 1)),
        endDate: isoDate(new Date(now.getFullYear(), 11, 31)),
      };
    },
  },
];

export function getDefaultFilters(): ReportFilters {
  const preset = DATE_PRESETS.find((p) => p.value === 'this_month')!;
  return { accountId: 'ALL', preset: preset.value, ...preset.getRange() };
}

// ─── Component ─────────────────────────────────────────────────────────────────

interface ReportFiltersProps {
  filters: ReportFilters;
  accounts: Account[];
  onChange: (f: ReportFilters) => void;
}

export default function ReportFiltersBar({ filters, accounts, onChange }: ReportFiltersProps) {
  const activePreset = useMemo(
    () => DATE_PRESETS.find((p) => p.value === filters.preset),
    [filters.preset]
  );

  const handlePreset = (value: string) => {
    const p = DATE_PRESETS.find((x) => x.value === value);
    if (!p) return;
    onChange({ ...filters, preset: value, ...p.getRange() });
  };

  const handleAccount = (value: string) => {
    onChange({ ...filters, accountId: value });
  };

  return (
    <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border/40 -mx-6 px-6 py-3 mb-2">
      <div className="flex flex-wrap items-center gap-3">
        {/* Icon + label */}
        <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </div>

        {/* Date preset buttons */}
        <div className="flex items-center gap-1 flex-wrap">
          <CalendarDays className="h-4 w-4 text-muted-foreground mr-1" />
          {DATE_PRESETS.map((p) => (
            <Button
              key={p.value}
              variant={filters.preset === p.value ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handlePreset(p.value)}
              className={`h-7 px-3 rounded-full text-xs font-bold transition-all ${
                filters.preset === p.value
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {p.label}
            </Button>
          ))}
        </div>

        {/* Account selector */}
        <div className="ml-auto">
          <Select value={filters.accountId} onValueChange={handleAccount}>
            <SelectTrigger className="h-8 rounded-xl text-xs font-bold min-w-[160px] border-border/60">
              <SelectValue placeholder="All Accounts" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL" className="font-bold text-xs">All Accounts</SelectItem>
              {accounts.map((a) => (
                <SelectItem key={a.id} value={a.id} className="text-xs font-semibold">
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Active range display */}
      {activePreset && (
        <p className="text-[11px] text-muted-foreground mt-1 font-medium">
          {activePreset.label} · {filters.startDate} → {filters.endDate}
        </p>
      )}
    </div>
  );
}

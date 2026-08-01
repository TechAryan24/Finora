import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Filter, X, Calendar, RefreshCw } from 'lucide-react';
import type { Account } from '@/services/accountService';
import type { TransactionFilterParams } from '@/services/transactionService';
import { format as formatDate, subDays, startOfWeek, startOfMonth } from 'date-fns';

interface TransactionFilterBarProps {
  accounts: Account[];
  filters: TransactionFilterParams;
  onFilterChange: (newFilters: TransactionFilterParams) => void;
  onReset: () => void;
}

const CATEGORIES = [
  'ALL',
  'Food & Dining',
  'Groceries',
  'Housing & Rent',
  'Utilities',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Health & Medical',
  'Salary & Income',
  'Investments',
  'Transfer',
  'Travel',
  'Education',
  'Bills & Subscriptions',
  'Personal Care',
  'Gifts & Donations',
  'General',
];

export default function TransactionFilterBar({
  accounts,
  filters,
  onFilterChange,
  onReset,
}: TransactionFilterBarProps) {
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [localSearch, setLocalSearch] = useState<string>(filters.search || '');

  // Keep local search in sync if filters.search changes externally (e.g. Reset)
  useEffect(() => {
    setLocalSearch(filters.search || '');
  }, [filters.search]);

  // Debounce search input by 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      if ((filters.search || '') !== localSearch) {
        onFilterChange({ ...filters, search: localSearch || undefined, page: 1 });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch]);

  const activeAccount = accounts.find((a) => a.id === filters.accountId);

  const activeFiltersCount = [
    Boolean(filters.search),
    Boolean(filters.accountId),
    Boolean(filters.type),
    Boolean(filters.category),
    Boolean(filters.status),
    Boolean(filters.startDate),
    Boolean(filters.endDate),
    filters.minAmount !== undefined,
    filters.maxAmount !== undefined,
  ].filter(Boolean).length;

  // Quick Date Presets
  const applyDatePreset = (preset: 'today' | 'week' | 'month' | '30days') => {
    const today = new Date();
    const todayStr = formatDate(today, 'yyyy-MM-dd');
    let startStr = todayStr;

    if (preset === 'week') {
      startStr = formatDate(startOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd');
    } else if (preset === 'month') {
      startStr = formatDate(startOfMonth(today), 'yyyy-MM-dd');
    } else if (preset === '30days') {
      startStr = formatDate(subDays(today, 30), 'yyyy-MM-dd');
    }

    onFilterChange({
      ...filters,
      startDate: startStr,
      endDate: todayStr,
      page: 1,
    });
  };

  return (
    <div className="space-y-3">
      {/* Primary Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-card p-2 rounded-2xl border border-border/60 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search merchant, description, tags, amount..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="pl-9 bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm font-medium h-10"
          />
          {localSearch && (
            <button
              onClick={() => {
                setLocalSearch('');
                onFilterChange({ ...filters, search: undefined, page: 1 });
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="h-6 w-px bg-border/50 hidden sm:block" />

        {/* Quick Type Select */}
        <Select
          value={filters.type || 'ALL'}
          onValueChange={(val) => onFilterChange({ ...filters, type: val === 'ALL' ? undefined : val, page: 1 })}
        >
          <SelectTrigger className="w-full sm:w-[130px] rounded-xl font-semibold border-none bg-muted/40 sm:bg-transparent h-10">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Types</SelectItem>
            <SelectItem value="EXPENSE">Expense</SelectItem>
            <SelectItem value="INCOME">Income</SelectItem>
            <SelectItem value="TRANSFER">Transfer</SelectItem>
          </SelectContent>
        </Select>

        {/* Quick Account Select */}
        <Select
          value={filters.accountId || 'ALL'}
          onValueChange={(val) => onFilterChange({ ...filters, accountId: val === 'ALL' ? undefined : val, page: 1 })}
        >
          <SelectTrigger className="w-full sm:w-[160px] rounded-xl font-semibold border-none bg-muted/40 sm:bg-transparent h-10">
            <SelectValue placeholder="Account" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Accounts</SelectItem>
            {accounts.map((acc) => (
              <SelectItem key={acc.id} value={acc.id}>
                {acc.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant={showAdvanced ? 'secondary' : 'ghost'}
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="gap-2 font-semibold rounded-xl w-full sm:w-auto"
        >
          <Filter className="h-4 w-4" />
          <span>Filters</span>
          {activeFiltersCount > 0 && (
            <Badge className="h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
              {activeFiltersCount}
            </Badge>
          )}
        </Button>

        {activeFiltersCount > 0 && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setLocalSearch('');
              onReset();
            }}
            title="Reset All Filters"
            className="rounded-xl text-muted-foreground hover:text-foreground"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Active Filter Badges Row */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-1">
          <span className="text-xs font-bold text-muted-foreground mr-1">Active Filters:</span>

          {filters.search && (
            <Badge variant="secondary" className="gap-1.5 rounded-lg py-1 px-2 text-xs font-semibold">
              Search: "{filters.search}"
              <X
                className="h-3 w-3 cursor-pointer hover:text-rose-500"
                onClick={() => {
                  setLocalSearch('');
                  onFilterChange({ ...filters, search: undefined, page: 1 });
                }}
              />
            </Badge>
          )}

          {filters.type && (
            <Badge variant="secondary" className="gap-1.5 rounded-lg py-1 px-2 text-xs font-semibold">
              Type: {filters.type}
              <X
                className="h-3 w-3 cursor-pointer hover:text-rose-500"
                onClick={() => onFilterChange({ ...filters, type: undefined, page: 1 })}
              />
            </Badge>
          )}

          {activeAccount && (
            <Badge variant="secondary" className="gap-1.5 rounded-lg py-1 px-2 text-xs font-semibold">
              Account: {activeAccount.name}
              <X
                className="h-3 w-3 cursor-pointer hover:text-rose-500"
                onClick={() => onFilterChange({ ...filters, accountId: undefined, page: 1 })}
              />
            </Badge>
          )}

          {filters.category && (
            <Badge variant="secondary" className="gap-1.5 rounded-lg py-1 px-2 text-xs font-semibold">
              Category: {filters.category}
              <X
                className="h-3 w-3 cursor-pointer hover:text-rose-500"
                onClick={() => onFilterChange({ ...filters, category: undefined, page: 1 })}
              />
            </Badge>
          )}

          {filters.status && (
            <Badge variant="secondary" className="gap-1.5 rounded-lg py-1 px-2 text-xs font-semibold">
              Status: {filters.status}
              <X
                className="h-3 w-3 cursor-pointer hover:text-rose-500"
                onClick={() => onFilterChange({ ...filters, status: undefined, page: 1 })}
              />
            </Badge>
          )}

          {(filters.startDate || filters.endDate) && (
            <Badge variant="secondary" className="gap-1.5 rounded-lg py-1 px-2 text-xs font-semibold">
              Date: {filters.startDate || 'Start'} to {filters.endDate || 'Today'}
              <X
                className="h-3 w-3 cursor-pointer hover:text-rose-500"
                onClick={() => onFilterChange({ ...filters, startDate: undefined, endDate: undefined, page: 1 })}
              />
            </Badge>
          )}

          {filters.minAmount !== undefined && (
            <Badge variant="secondary" className="gap-1.5 rounded-lg py-1 px-2 text-xs font-semibold">
              Min: ₹{filters.minAmount}
              <X
                className="h-3 w-3 cursor-pointer hover:text-rose-500"
                onClick={() => onFilterChange({ ...filters, minAmount: undefined, page: 1 })}
              />
            </Badge>
          )}

          {filters.maxAmount !== undefined && (
            <Badge variant="secondary" className="gap-1.5 rounded-lg py-1 px-2 text-xs font-semibold">
              Max: ₹{filters.maxAmount}
              <X
                className="h-3 w-3 cursor-pointer hover:text-rose-500"
                onClick={() => onFilterChange({ ...filters, maxAmount: undefined, page: 1 })}
              />
            </Badge>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setLocalSearch('');
              onReset();
            }}
            className="text-xs text-rose-500 hover:text-rose-600 font-bold h-7 px-2"
          >
            Clear All
          </Button>
        </div>
      )}

      {/* Advanced Filters Expandable Drawer/Section */}
      {showAdvanced && (
        <div className="p-4 bg-card rounded-2xl border border-border/60 shadow-sm space-y-4 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Category */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-muted-foreground uppercase">Category</span>
              <Select
                value={filters.category || 'ALL'}
                onValueChange={(val) => onFilterChange({ ...filters, category: val === 'ALL' ? undefined : val, page: 1 })}
              >
                <SelectTrigger className="rounded-xl h-9 text-xs font-semibold">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-muted-foreground uppercase">Status</span>
              <Select
                value={filters.status || 'ALL'}
                onValueChange={(val) => onFilterChange({ ...filters, status: val === 'ALL' ? undefined : val, page: 1 })}
              >
                <SelectTrigger className="rounded-xl h-9 text-xs font-semibold">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="RECONCILED">Reconciled</SelectItem>
                  <SelectItem value="ARCHIVED">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Min Amount */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-muted-foreground uppercase">Min Amount</span>
              <Input
                type="number"
                placeholder="0.00"
                value={filters.minAmount ?? ''}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    minAmount: e.target.value ? parseFloat(e.target.value) : undefined,
                    page: 1,
                  })
                }
                className="rounded-xl h-9 text-xs font-semibold"
              />
            </div>

            {/* Max Amount */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-muted-foreground uppercase">Max Amount</span>
              <Input
                type="number"
                placeholder="No Limit"
                value={filters.maxAmount ?? ''}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    maxAmount: e.target.value ? parseFloat(e.target.value) : undefined,
                    page: 1,
                  })
                }
                className="rounded-xl h-9 text-xs font-semibold"
              />
            </div>

            {/* Start Date */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-muted-foreground uppercase">Start Date</span>
              <Input
                type="date"
                value={filters.startDate || ''}
                onChange={(e) => onFilterChange({ ...filters, startDate: e.target.value || undefined, page: 1 })}
                className="rounded-xl h-9 text-xs"
              />
            </div>

            {/* End Date */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-muted-foreground uppercase">End Date</span>
              <Input
                type="date"
                value={filters.endDate || ''}
                onChange={(e) => onFilterChange({ ...filters, endDate: e.target.value || undefined, page: 1 })}
                className="rounded-xl h-9 text-xs"
              />
            </div>
          </div>

          {/* Quick Date Presets Row */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/40">
            <span className="text-xs font-bold text-muted-foreground mr-1 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-primary" /> Date Presets:
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => applyDatePreset('today')}
              className="rounded-xl h-7 text-xs font-semibold"
            >
              Today
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => applyDatePreset('week')}
              className="rounded-xl h-7 text-xs font-semibold"
            >
              This Week
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => applyDatePreset('month')}
              className="rounded-xl h-7 text-xs font-semibold"
            >
              This Month
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => applyDatePreset('30days')}
              className="rounded-xl h-7 text-xs font-semibold"
            >
              Last 30 Days
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

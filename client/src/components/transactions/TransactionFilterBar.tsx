import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Filter, X, Calendar, DollarSign, Tag } from 'lucide-react';
import type { Account } from '@/services/accountService';
import type { TransactionFilterParams } from '@/services/transactionService';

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
  'General',
];

export default function TransactionFilterBar({
  accounts,
  filters,
  onFilterChange,
  onReset,
}: TransactionFilterBarProps) {
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  const hasActiveFilters = Boolean(
    filters.search ||
    filters.accountId ||
    filters.type ||
    filters.category ||
    filters.startDate ||
    filters.endDate ||
    filters.minAmount ||
    filters.maxAmount
  );

  return (
    <div className="space-y-3">
      {/* Primary Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-card p-2 rounded-2xl border border-border/60 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search merchant, description, tags, amount..."
            value={filters.search || ''}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value, page: 1 })}
            className="pl-9 bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm font-medium h-10"
          />
          {filters.search && (
            <button
              onClick={() => onFilterChange({ ...filters, search: '', page: 1 })}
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
          <SelectTrigger className="w-[130px] rounded-xl font-semibold border-none bg-transparent h-10">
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
          <SelectTrigger className="w-[160px] rounded-xl font-semibold border-none bg-transparent h-10">
            <SelectValue placeholder="Account" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Accounts</SelectItem>
            {accounts.map(acc => (
              <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant={showAdvanced ? 'secondary' : 'ghost'}
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="gap-2 font-semibold rounded-xl"
        >
          <Filter className="h-4 w-4" />
          <span className="hidden sm:inline">Filters</span>
          {hasActiveFilters && <span className="h-2 w-2 rounded-full bg-primary" />}
        </Button>

        {hasActiveFilters && (
          <Button variant="ghost" size="icon" onClick={onReset} className="rounded-xl text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Advanced Filters Expandable Drawer/Section */}
      {showAdvanced && (
        <div className="p-4 bg-card rounded-2xl border border-border/60 shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 animate-in fade-in duration-200">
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
                {CATEGORIES.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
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

          {/* Min Amount */}
          <div className="space-y-1">
            <span className="text-xs font-bold text-muted-foreground uppercase">Min Amount</span>
            <Input
              type="number"
              placeholder="0.00"
              value={filters.minAmount || ''}
              onChange={(e) => onFilterChange({ ...filters, minAmount: e.target.value ? parseFloat(e.target.value) : undefined, page: 1 })}
              className="rounded-xl h-9 text-xs font-semibold"
            />
          </div>
        </div>
      )}
    </div>
  );
}

import { Button } from '@/components/ui/button';
import { PlusCircle, Wallet } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import MonthYearPicker from '@/components/budgets/MonthYearPicker';
import { type Account } from '@/services/accountService';

interface BudgetHeaderProps {
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  selectedAccountId: string;
  onScopeChange: (accountId: string) => void;
  userAccounts: Account[];
  onCreateClick: () => void;
}

export default function BudgetHeader({
  selectedMonth,
  onMonthChange,
  selectedAccountId,
  onScopeChange,
  userAccounts,
  onCreateClick,
}: BudgetHeaderProps) {
  const activeAccountObj = userAccounts.find(a => a.id === selectedAccountId);

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="min-w-0">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Financial Control Center</h2>
        <p className="text-muted-foreground mt-1 text-sm font-medium">
          Monitor real-time spending against your monthly financial plan.
          {activeAccountObj ? ` Filtered scope: ${activeAccountObj.name}` : ' Scope: All Accounts'}
        </p>
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
        {/* Budget Scope Dropdown */}
        <Select value={selectedAccountId} onValueChange={onScopeChange}>
          <SelectTrigger className="w-[170px] sm:w-[185px] bg-card border-border/60 rounded-xl h-10 font-bold text-xs shadow-sm shrink-0">
            <div className="flex items-center gap-1.5 truncate">
              <Wallet className="h-3.5 w-3.5 text-primary shrink-0" />
              <SelectValue placeholder="Budget Scope" />
            </div>
          </SelectTrigger>
          <SelectContent className="rounded-xl max-h-[280px]">
            <SelectItem value="ALL" className="font-bold text-xs">
              🌐 All Accounts (Default)
            </SelectItem>
            {userAccounts.map((acc) => (
              <SelectItem key={acc.id} value={acc.id} className="font-semibold text-xs">
                💳 {acc.name} ({acc.type})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <MonthYearPicker selectedMonth={selectedMonth} onChange={onMonthChange} />

        <Button
          onClick={onCreateClick}
          className="gap-2 shadow-sm hover:shadow transition-all rounded-xl font-bold bg-primary text-primary-foreground h-10 px-4 text-xs shrink-0"
        >
          <PlusCircle className="h-4 w-4" /> Create Budget
        </Button>
      </div>
    </div>
  );
}

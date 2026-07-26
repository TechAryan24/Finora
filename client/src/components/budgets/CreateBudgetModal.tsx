import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { budgetService } from '@/services/budgetService';
import { type Account } from '@/services/accountService';
import { generateMonthOptions, getCurrentMonthString } from '@/lib/dateUtils';
import { useCurrency } from '@/context/CurrencyContext';

interface CreateBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  currentMonth?: string;
  selectedMonth?: string;
  accounts?: Account[];
  userAccounts?: Account[];
}

const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Healthcare',
  'Bills & Utilities',
  'Education',
  'Travel',
  'Personal Care',
  'Housing & Rent',
  'General',
];

export default function CreateBudgetModal({
  isOpen,
  onClose,
  onSuccess,
  currentMonth,
  selectedMonth: initialSelectedMonth,
}: CreateBudgetModalProps) {
  const { currencyInfo, convertToBase } = useCurrency();
  const [selectedMonth, setSelectedMonth] = useState<string>(initialSelectedMonth || currentMonth || getCurrentMonthString());
  const [category, setCategory] = useState<string>('Food & Dining');
  const [limit, setLimit] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedMonth(currentMonth || getCurrentMonthString());
    }
  }, [isOpen, currentMonth]);

  const handleSubmit = async () => {
    setError(null);
    if (!limit || parseFloat(limit) <= 0) {
      setError('Please enter a valid monthly budget limit');
      return;
    }

    try {
      setLoading(true);
      const limitInUSD = convertToBase(parseFloat(limit));
      await budgetService.createBudget({
        category,
        limit: limitInUSD,
        month: selectedMonth,
        notes: notes || undefined,
      });

      onSuccess();
      onClose();
      setLimit('');
      setNotes('');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to create budget');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px] rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">Create Category Budget</DialogTitle>
          <DialogDescription className="text-xs font-medium">
            Set a monthly spending limit for {selectedMonth}. Spending will be calculated automatically from your transactions.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="grid gap-4 py-3">
          <div className="grid gap-2">
            <Label className="text-xs font-bold uppercase text-muted-foreground">Target Month</Label>
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="rounded-xl h-11 font-bold">
                <SelectValue placeholder="Select Month" />
              </SelectTrigger>
              <SelectContent className="max-h-[250px]">
                {generateMonthOptions(6, 12).map(m => (
                  <SelectItem key={m} value={m} className="font-semibold">{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label className="text-xs font-bold uppercase text-muted-foreground">Expense Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="rounded-xl h-11 font-bold">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {EXPENSE_CATEGORIES.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label className="text-xs font-bold uppercase text-muted-foreground">Budget Limit ({currencyInfo.symbol} {currencyInfo.code})</Label>
            <Input
              type="number"
              step="0.01"
              placeholder="e.g. 10000"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              className="rounded-xl h-11 font-bold text-base"
              autoFocus
            />
          </div>

          <div className="grid gap-2">
            <Label className="text-xs font-bold uppercase text-muted-foreground">Optional Note</Label>
            <Textarea
              placeholder="e.g. Max limit for dining out and coffee"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="rounded-xl resize-none h-20"
            />
          </div>
        </div>

        <DialogFooter>
          <Button disabled={loading} onClick={handleSubmit} className="rounded-xl font-bold w-full h-11 bg-primary text-primary-foreground">
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Save Budget Limit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

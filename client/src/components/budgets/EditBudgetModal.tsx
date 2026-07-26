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
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Trash2, Target } from 'lucide-react';
import { budgetService, type BudgetMetrics } from '@/services/budgetService';
import { type Account } from '@/services/accountService';
import { useCurrency } from '@/context/CurrencyContext';

interface EditBudgetModalProps {
  budget: BudgetMetrics | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  selectedMonth?: string;
  accounts?: Account[];
  userAccounts?: Account[];
}

export default function EditBudgetModal({
  budget,
  isOpen,
  onClose,
  onSuccess,
}: EditBudgetModalProps) {
  const { currencyInfo, convert, convertToBase } = useCurrency();
  const [limit, setLimit] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Detect if this is an unassigned (auto-derived) category with no DB row yet
  const isUnassigned = Boolean(budget?.id?.startsWith('unassigned-'));

  useEffect(() => {
    if (budget) {
      // If limit is 0 (no budget set yet), leave the input empty so user types a value
      if (budget.limit > 0) {
        const convertedLimit = convert(budget.limit);
        setLimit(Number.isInteger(convertedLimit) ? convertedLimit.toString() : convertedLimit.toFixed(2));
      } else {
        setLimit('');
      }
      setNotes((budget as any).notes || '');
      setError(null);
    }
  }, [budget, convert]);

  if (!budget) return null;

  const handleUpdate = async () => {
    setError(null);
    const parsedLimit = parseFloat(limit);
    if (!limit || isNaN(parsedLimit) || parsedLimit <= 0) {
      setError(`Please enter a valid spending limit in ${currencyInfo.code}`);
      return;
    }

    try {
      setLoading(true);
      const limitInUSD = convertToBase(parsedLimit);

      await budgetService.updateBudget(budget.id, {
        limit: limitInUSD,
        notes: notes || undefined,
        category: budget.category,
        month: budget.month,
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to update budget');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to remove the "${budget.category}" budget? This cannot be undone.`)) return;

    try {
      setDeleting(true);

      if (isUnassigned) {
        // Unassigned categories have no DB row – nothing to delete, just close
        onSuccess();
        onClose();
        return;
      }

      await budgetService.deleteBudget(budget.id);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete budget');
    } finally {
      setDeleting(false);
    }
  };

  const modalTitle = isUnassigned || budget.limit === 0
    ? `Set Target – ${budget.category}`
    : `Edit ${budget.category} Budget`;

  const modalDesc = isUnassigned || budget.limit === 0
    ? `Set a monthly spending limit for ${budget.category}. You have already spent money in this category but no limit is defined yet.`
    : `Update your spending limit for ${budget.month}. Amount spent is calculated automatically from transactions.`;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[450px] rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold flex items-center gap-2">
            {isUnassigned || budget.limit === 0
              ? <Target className="h-5 w-5 text-primary" />
              : null}
            {modalTitle}
          </DialogTitle>
          <DialogDescription className="text-xs font-medium">
            {modalDesc}
          </DialogDescription>
        </DialogHeader>

        {/* Unassigned info banner */}
        {isUnassigned && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-semibold">
            ⚠️ This category has <span className="font-bold">{currencyInfo.symbol}{convert(budget.spent).toFixed(2)}</span> in transactions but no spending limit set. Enter a limit below to start tracking it.
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="grid gap-4 py-3">
          {/* Category (read only) */}
          <div className="grid gap-2">
            <Label className="text-xs font-bold uppercase text-muted-foreground">Category</Label>
            <Input value={budget.category} readOnly className="rounded-xl bg-muted/40 font-bold text-sm" />
          </div>

          {/* Budget Limit */}
          <div className="grid gap-2">
            <Label className="text-xs font-bold uppercase text-muted-foreground">
              Monthly Spending Limit ({currencyInfo.symbol} {currencyInfo.code})
            </Label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              placeholder={`Enter limit in ${currencyInfo.code}`}
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              className="rounded-xl h-11 font-bold text-base"
              autoFocus
            />
            {budget.spent > 0 && (
              <p className="text-[11px] text-muted-foreground font-medium">
                Current spending: <span className="font-bold text-foreground">
                  {currencyInfo.symbol}{convert(budget.spent).toFixed(2)} {currencyInfo.code}
                </span>
              </p>
            )}
          </div>

          {/* Notes */}
          <div className="grid gap-2">
            <Label className="text-xs font-bold uppercase text-muted-foreground">Notes (Optional)</Label>
            <Textarea
              value={notes}
              placeholder="Add any notes about this budget category..."
              onChange={(e) => setNotes(e.target.value)}
              className="rounded-xl resize-none h-20"
            />
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {/* Delete button – only show for categories that have something to remove */}
          <Button
            variant="destructive"
            disabled={deleting || loading}
            onClick={handleDelete}
            className="rounded-xl font-bold w-full sm:w-auto gap-2"
          >
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            {isUnassigned ? 'Dismiss' : 'Delete Budget'}
          </Button>

          <Button
            disabled={loading || deleting}
            onClick={handleUpdate}
            className="rounded-xl font-bold flex-1 h-11 bg-primary text-primary-foreground gap-2"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isUnassigned || budget.limit === 0 ? 'Set Limit & Save' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

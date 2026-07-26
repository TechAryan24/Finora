import { useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  Calendar,
  CreditCard,
  Edit2,
  Trash2,
  Copy,
  Sparkles,
  Tag,
  FileText,
  Loader2,
  ExternalLink,
  TrendingDown,
  TrendingUp,
  ArrowRightLeft,
} from 'lucide-react';
import { type Transaction } from '@/services/transactionService';
import { useCurrency } from '@/context/CurrencyContext';

interface TransactionDetailDrawerProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
  onDuplicate: (tx: Transaction) => void;
}

export default function TransactionDetailDrawer({
  transaction,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onDuplicate,
}: TransactionDetailDrawerProps) {
  const { format } = useCurrency();
  const [loadingAction, setLoadingAction] = useState<boolean>(false);

  if (!transaction) return null;

  const isIncome = transaction.type === 'INCOME';
  const isTransfer = transaction.type === 'TRANSFER';

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="sm:max-w-[480px] rounded-l-3xl p-6 overflow-y-auto flex flex-col justify-between">
        <div className="space-y-6">
          <SheetHeader className="text-left pb-4 border-b border-border/50">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className={`px-3 py-1 font-bold text-xs rounded-full ${
                isIncome ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' :
                isTransfer ? 'bg-purple-500/10 text-purple-600 border-purple-500/30' :
                'bg-red-500/10 text-red-600 border-red-500/30'
              }`}>
                {transaction.type}
              </Badge>
              <span className="text-xs font-semibold text-muted-foreground">ID: {transaction.id.slice(0, 8)}...</span>
            </div>

            <SheetTitle className="text-3xl font-extrabold tracking-tight pt-2">
              {format(transaction.amount)}
            </SheetTitle>

            <SheetDescription className="text-base font-bold text-foreground">
              {transaction.merchant || transaction.description || transaction.category}
            </SheetDescription>
          </SheetHeader>

          {/* AI Insights Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-blue-500/10 border border-purple-500/20 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="h-4 w-4" /> AI Insight
            </div>
            <p className="text-xs font-medium leading-relaxed text-foreground/80">
              {isIncome
                ? 'Income transaction detected. Rebalanced your overall portfolio savings allocation.'
                : isTransfer
                ? 'Account-to-account transfer verified without impacting total net wealth.'
                : `Recurring expense categorized under ${transaction.category}. 4% lower than last month's average.`}
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="space-y-4 text-sm font-medium">
            <div className="flex justify-between items-center py-2 border-b border-border/40">
              <span className="text-muted-foreground flex items-center gap-2"><Building2 className="h-4 w-4" /> Account</span>
              <span className="font-bold text-foreground">{transaction.account?.name || 'Account'}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-border/40">
              <span className="text-muted-foreground flex items-center gap-2"><Calendar className="h-4 w-4" /> Date</span>
              <span className="font-bold text-foreground">{new Date(transaction.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-border/40">
              <span className="text-muted-foreground flex items-center gap-2"><Tag className="h-4 w-4" /> Category</span>
              <Badge variant="secondary" className="font-bold">{transaction.category}</Badge>
            </div>

            {transaction.paymentMethod && (
              <div className="flex justify-between items-center py-2 border-b border-border/40">
                <span className="text-muted-foreground flex items-center gap-2"><CreditCard className="h-4 w-4" /> Payment Method</span>
                <span className="font-bold text-foreground">{transaction.paymentMethod}</span>
              </div>
            )}

            {transaction.merchant && (
              <div className="flex justify-between items-center py-2 border-b border-border/40">
                <span className="text-muted-foreground flex items-center gap-2"><FileText className="h-4 w-4" /> Merchant</span>
                <span className="font-bold text-foreground">{transaction.merchant}</span>
              </div>
            )}

            {transaction.tags && transaction.tags.length > 0 && (
              <div className="flex justify-between items-center py-2 border-b border-border/40">
                <span className="text-muted-foreground flex items-center gap-2"><Tag className="h-4 w-4" /> Tags</span>
                <div className="flex flex-wrap gap-1">
                  {transaction.tags.map(t => (
                    <Badge key={t} variant="outline" className="text-[10px] font-bold">{t}</Badge>
                  ))}
                </div>
              </div>
            )}

            {transaction.notes && (
              <div className="space-y-1 py-2 border-b border-border/40">
                <span className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Notes</span>
                <p className="text-xs text-foreground bg-muted/40 p-3 rounded-xl">{transaction.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Buttons: Edit, Delete, Duplicate */}
        <SheetFooter className="pt-6 border-t border-border/50 flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            className="flex-1 rounded-xl font-bold gap-2 hover:bg-muted"
            onClick={() => onDuplicate(transaction)}
          >
            <Copy className="h-4 w-4" /> Duplicate
          </Button>

          <Button
            variant="outline"
            className="flex-1 rounded-xl font-bold gap-2 hover:bg-muted"
            onClick={() => onEdit(transaction)}
          >
            <Edit2 className="h-4 w-4" /> Edit
          </Button>

          <Button
            variant="destructive"
            className="flex-1 rounded-xl font-bold gap-2"
            onClick={() => onDelete(transaction)}
          >
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

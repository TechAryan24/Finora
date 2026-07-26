import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useParams, useNavigate } from 'react-router-dom';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  Download,
  Plus,
  Trash2,
  FileX2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit2,
  Copy,
  ArrowRightLeft,
  Building2,
  Filter,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { transactionService, type Transaction, type TransactionFilterParams, type Pagination } from '@/services/transactionService';
import { accountService, type Account } from '@/services/accountService';
import { useCurrency } from '@/context/CurrencyContext';
import AddTransactionModal from '@/components/transactions/AddTransactionModal';
import TransactionDetailDrawer from '@/components/transactions/TransactionDetailDrawer';
import TransactionFilterBar from '@/components/transactions/TransactionFilterBar';

const getCategoryBadgeClass = (category: string, type: string) => {
  if (type === 'INCOME') return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30';
  if (type === 'TRANSFER') return 'bg-purple-500/10 text-purple-600 border-purple-500/30';
  switch (category) {
    case 'Food & Dining': return 'bg-pink-500/10 text-pink-600 border-pink-500/30';
    case 'Groceries': return 'bg-orange-500/10 text-orange-600 border-orange-500/30';
    case 'Utilities': return 'bg-blue-500/10 text-blue-600 border-blue-500/30';
    case 'Housing & Rent': return 'bg-amber-500/10 text-amber-600 border-amber-500/30';
    default: return 'bg-slate-500/10 text-slate-600 border-slate-500/30';
  }
};

export default function Transactions() {
  const { format } = useCurrency();
  const [searchParams, setSearchParams] = useSearchParams();
  const params = useParams<{ accountId?: string }>();
  const navigate = useNavigate();

  // Selected account from route parameter or query param
  const activeAccountId = params.accountId || searchParams.get('accountId') || undefined;

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 20, totalPages: 1 });

  // Filters state
  const [filters, setFilters] = useState<TransactionFilterParams>({
    page: 1,
    limit: 20,
    accountId: activeAccountId,
  });

  // UI state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [selectedTxForDrawer, setSelectedTxForDrawer] = useState<Transaction | null>(null);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [bulkDeleting, setBulkDeleting] = useState<boolean>(false);
  const [exporting, setExporting] = useState<boolean>(false);

  // Sync activeAccountId from URL params
  useEffect(() => {
    setFilters(prev => ({
      ...prev,
      accountId: activeAccountId,
      page: 1,
    }));
  }, [activeAccountId]);

  // Fetch data function
  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const [txRes, accountsData] = await Promise.all([
        transactionService.getTransactions(filters),
        accountService.getAccounts(),
      ]);
      setTransactions(txRes.data);
      setPagination(txRes.pagination);
      setAccounts(accountsData);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTransactions();
    const handleRefresh = () => fetchTransactions();
    window.addEventListener('financialDataChanged', handleRefresh);
    return () => window.removeEventListener('financialDataChanged', handleRefresh);
  }, [filters, fetchTransactions]);

  const activeAccountObj = accounts.find(a => a.id === activeAccountId);

  // Selection handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(transactions.map(t => t.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(i => i !== id));
    }
  };

  // Actions
  const handleDeleteOne = async (tx: Transaction) => {
    if (!confirm(`Are you sure you want to delete "${tx.merchant || tx.description || 'this transaction'}"? Account balance will be restored.`)) return;
    try {
      await transactionService.deleteTransaction(tx.id);
      if (selectedTxForDrawer?.id === tx.id) setSelectedTxForDrawer(null);
      fetchTransactions();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete transaction');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Delete ${selectedIds.length} selected transactions? Account balances will be restored.`)) return;

    try {
      setBulkDeleting(true);
      await transactionService.bulkDelete(selectedIds);
      setSelectedIds([]);
      fetchTransactions();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Bulk delete failed');
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      setExporting(true);
      await transactionService.exportCSV(filters);
    } catch (error: any) {
      alert('Failed to export CSV');
    } finally {
      setExporting(false);
    }
  };

  const handleDuplicate = async (tx: Transaction) => {
    try {
      await transactionService.createTransaction({
        accountId: tx.accountId,
        amount: tx.amount,
        type: tx.type,
        category: tx.category,
        merchant: tx.merchant ? `${tx.merchant} (Copy)` : undefined,
        description: tx.description ? `${tx.description} (Copy)` : undefined,
        date: new Date().toISOString().split('T')[0],
        paymentMethod: tx.paymentMethod,
        tags: tx.tags,
        notes: tx.notes,
      });
      fetchTransactions();
    } catch (error: any) {
      alert('Failed to duplicate transaction');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-3xl font-extrabold tracking-tight">
              {activeAccountObj ? `${activeAccountObj.name} Transactions` : 'Transactions'}
            </h2>
            {activeAccountObj && (
              <Badge variant="secondary" className="font-bold text-xs">
                {activeAccountObj.type}
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-1 text-sm font-medium">
            {activeAccountObj
              ? `Filtered view of activity on ${activeAccountObj.name}. Balance: ${format(activeAccountObj.currentBalance)}`
              : 'Complete financial ledger across all your connected accounts.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {activeAccountId && (
            <Button
              variant="outline"
              onClick={() => navigate('/transactions')}
              className="gap-2 rounded-xl font-semibold border-border/60"
            >
              View All Accounts
            </Button>
          )}

          <Button
            variant="outline"
            disabled={exporting}
            onClick={handleExportCSV}
            className="gap-2 shadow-sm hover:shadow transition-all bg-background rounded-xl font-semibold"
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Export CSV
          </Button>

          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="gap-2 shadow-md hover:shadow-lg transition-all rounded-xl font-bold bg-primary text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Add Transaction
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <TransactionFilterBar
        accounts={accounts}
        filters={filters}
        onFilterChange={(newFilters) => setFilters(newFilters)}
        onReset={() => setFilters({ page: 1, limit: 20, accountId: activeAccountId })}
      />

      {/* Bulk Selection Toolbar */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 rounded-2xl bg-card border border-primary/30 flex items-center justify-between shadow-sm"
          >
            <div className="flex items-center gap-3">
              <Badge className="font-bold bg-primary text-primary-foreground">
                {selectedIds.length} Selected
              </Badge>
              <span className="text-xs font-semibold text-muted-foreground">Select actions to apply in bulk</span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="destructive"
                size="sm"
                disabled={bulkDeleting}
                onClick={handleBulkDelete}
                className="gap-2 rounded-xl font-bold text-xs"
              >
                {bulkDeleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                Delete Selected
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedIds([])}
                className="rounded-xl text-xs font-bold"
              >
                Clear
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transaction Table */}
      <div className="rounded-2xl border border-border/60 bg-card overflow-hidden shadow-sm">
        <div className="relative w-full overflow-auto max-h-[620px]">
          <Table>
            <TableHeader className="bg-muted/40 sticky top-0 z-10 backdrop-blur-md">
              <TableRow className="hover:bg-transparent border-b-border/60">
                <TableHead className="w-[40px] pl-4">
                  <Checkbox
                    checked={transactions.length > 0 && selectedIds.length === transactions.length}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground w-[110px] h-12">Date</TableHead>
                <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground h-12">Merchant / Description</TableHead>
                <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground hidden md:table-cell h-12">Category</TableHead>
                <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground hidden sm:table-cell h-12">Account</TableHead>
                <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground hidden lg:table-cell h-12">Type</TableHead>
                <TableHead className="text-right font-semibold text-xs tracking-wider uppercase text-muted-foreground h-12">Amount</TableHead>
                <TableHead className="text-right font-semibold text-xs tracking-wider uppercase text-muted-foreground w-[120px] pr-4 h-12">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-64 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <p className="text-sm font-medium text-muted-foreground">Loading transactions...</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : transactions.length > 0 ? (
                transactions.map((tx, index) => {
                  const isSelected = selectedIds.includes(tx.id);
                  const isIncome = tx.type === 'INCOME';
                  const isTransfer = tx.type === 'TRANSFER';

                  return (
                    <motion.tr
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.02, type: 'spring', stiffness: 350, damping: 25 }}
                      key={tx.id}
                      className={`group hover:bg-muted/40 transition-colors border-b-border/40 last:border-0 ${
                        isSelected ? 'bg-primary/5' : ''
                      }`}
                    >
                      <TableCell className="pl-4">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(checked) => handleSelectOne(tx.id, Boolean(checked))}
                        />
                      </TableCell>
                      <TableCell className="font-medium text-xs text-muted-foreground">
                        {new Date(tx.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </TableCell>
                      <TableCell 
                        className="cursor-pointer"
                        onClick={() => setSelectedTxForDrawer(tx)}
                      >
                        <div className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                          {tx.merchant || tx.description || tx.category}
                        </div>
                        {tx.description && tx.merchant && (
                          <div className="text-xs text-muted-foreground truncate max-w-[220px]">
                            {tx.description}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge variant="outline" className={`font-bold text-[11px] rounded-full px-2.5 py-0.5 ${getCategoryBadgeClass(tx.category, tx.type)}`}>
                          {tx.category || 'General'}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-xs font-semibold text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-muted-foreground/70" />
                          <span>{tx.account?.name || 'Account'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Badge variant="secondary" className="text-[10px] font-bold">
                          {tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell className={`text-right font-extrabold tracking-tight text-sm ${
                        isIncome ? 'text-emerald-500' : isTransfer ? 'text-purple-500' : 'text-foreground'
                      }`}>
                        {format(tx.amount)}
                      </TableCell>
                      <TableCell className="text-right pr-4">
                        <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-muted"
                            title="View Details"
                            onClick={() => setSelectedTxForDrawer(tx)}
                          >
                            <Eye className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-muted"
                            title="Duplicate"
                            onClick={() => handleDuplicate(tx)}
                          >
                            <Copy className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive"
                            title="Delete"
                            onClick={() => handleDeleteOne(tx)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="h-64 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground space-y-3">
                      <div className="p-4 rounded-full bg-muted/50 border border-border">
                        <FileX2 className="h-8 w-8 text-muted-foreground/50" />
                      </div>
                      <p className="text-lg font-bold text-foreground">No transactions found</p>
                      <p className="text-sm font-medium">Try adjusting search query, filters, or date ranges.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-border/60 bg-muted/20 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs font-semibold text-muted-foreground">
            Showing <span className="font-bold text-foreground">{transactions.length > 0 ? (pagination.page - 1) * pagination.limit + 1 : 0}</span> to{' '}
            <span className="font-bold text-foreground">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of{' '}
            <span className="font-bold text-foreground">{pagination.total}</span> transactions
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1 || loading}
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page! - 1 }))}
              className="rounded-xl font-bold h-8 text-xs gap-1"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Previous
            </Button>

            <span className="text-xs font-bold px-2">
              Page {pagination.page} of {pagination.totalPages || 1}
            </span>

            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page! + 1 }))}
              className="rounded-xl font-bold h-8 text-xs gap-1"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Add Transaction Modal */}
      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        accounts={accounts}
        defaultAccountId={activeAccountId}
        onSuccess={() => fetchTransactions()}
      />

      {/* Detail Drawer */}
      <TransactionDetailDrawer
        transaction={selectedTxForDrawer}
        isOpen={Boolean(selectedTxForDrawer)}
        onClose={() => setSelectedTxForDrawer(null)}
        onEdit={(tx) => {
          setSelectedTxForDrawer(null);
          // Edit flow trigger
          setIsAddModalOpen(true);
        }}
        onDelete={(tx) => handleDeleteOne(tx)}
        onDuplicate={(tx) => {
          setSelectedTxForDrawer(null);
          handleDuplicate(tx);
        }}
      />
    </div>
  );
}

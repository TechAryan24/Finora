import { useEffect, useState, useCallback, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, CalendarX2 } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  budgetService,
  type BudgetMetrics,
  type UnifiedBudgetData,
} from '@/services/budgetService';
import { accountService, type Account } from '@/services/accountService';

import BudgetHeader from '@/components/budgets/BudgetHeader';
import BudgetSummaryCard from '@/components/budgets/BudgetSummaryCard';
import CategoryBudgetList from '@/components/budgets/CategoryBudgetList';
import BudgetStatusBuckets from '@/components/budgets/BudgetStatusBuckets';
import RecentBudgetActivityPanel from '@/components/budgets/RecentBudgetActivityPanel';
import CreateBudgetModal from '@/components/budgets/CreateBudgetModal';
import EditBudgetModal from '@/components/budgets/EditBudgetModal';
import {
  BudgetSummarySkeleton,
  CategoryGridSkeleton,
  ActivitySkeleton,
} from '@/components/budgets/BudgetSkeletons';
import { getCurrentMonthString } from '@/lib/dateUtils';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function Budgets() {
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentMonthString);
  const [selectedAccountId, setSelectedAccountId] = useState<string>(() => {
    return localStorage.getItem('finora_budget_scope_account_id') || 'ALL';
  });

  const [userAccounts, setUserAccounts] = useState<Account[]>([]);
  const [data, setData] = useState<UnifiedBudgetData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [editingBudget, setEditingBudget] = useState<BudgetMetrics | null>(null);

  // Response cache map for instant scope switching
  const dataCache = useRef<Map<string, UnifiedBudgetData>>(new Map());

  const handleScopeChange = (val: string) => {
    setSelectedAccountId(val);
    localStorage.setItem('finora_budget_scope_account_id', val);
  };

  // Load accounts list once on mount
  useEffect(() => {
    accountService.getAccounts()
      .then(accs => {
        setUserAccounts(Array.isArray(accs) ? accs : []);
        dataCache.current.clear();
      })
      .catch(() => setUserAccounts([]));
  }, []);

  const fetchBudgetData = useCallback(async () => {
    const cacheKey = `${selectedMonth}_${selectedAccountId}`;
    const cached = dataCache.current.get(cacheKey);

    if (cached) {
      setData(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }

    try {
      // Unified single-pass backend fetching call
      const res = await budgetService.getUnifiedBudgetData(selectedMonth, selectedAccountId);
      dataCache.current.set(cacheKey, res);
      setData(res);
    } catch (error) {
      console.error('Failed to load budget data:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedAccountId]);

  useEffect(() => {
    fetchBudgetData();
    const handleRefresh = () => {
      dataCache.current.clear();
      fetchBudgetData();
    };
    window.addEventListener('financialDataChanged', handleRefresh);
    return () => window.removeEventListener('financialDataChanged', handleRefresh);
  }, [fetchBudgetData]);

  const activeAccountObj = userAccounts.find(a => a.id === selectedAccountId);
  const overview = data?.summary || null;
  const budgets = data?.categories || [];
  const statusBuckets = data?.statusBuckets || null;
  const recentActivity = data?.recentActivity || [];

  const hasNoBudget = !overview?.hasBudget && budgets.length === 0;

  const handleDeleteCategory = async (budget: BudgetMetrics) => {
    if (!confirm(`Are you sure you want to delete the "${budget.category}" budget? This cannot be undone.`)) return;
    try {
      await budgetService.deleteBudget(budget.id);
      dataCache.current.clear();
      fetchBudgetData();
    } catch (err) {
      console.error('Failed to delete budget:', err);
    }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Header Controls */}
      <motion.div variants={itemVariants}>
        <BudgetHeader
          selectedMonth={selectedMonth}
          onMonthChange={setSelectedMonth}
          selectedAccountId={selectedAccountId}
          onScopeChange={handleScopeChange}
          userAccounts={userAccounts}
          onCreateClick={() => setIsCreateOpen(true)}
        />
      </motion.div>

      {/* Empty State Banner if no budget plan exists for selected month */}
      {!loading && hasNoBudget ? (
        <motion.div variants={itemVariants}>
          <Card className="border-dashed border-2 border-primary/40 rounded-2xl bg-primary/5 p-8 text-center space-y-4">
            <div className="p-4 rounded-full bg-primary/10 text-primary w-16 h-16 mx-auto flex items-center justify-center">
              <CalendarX2 className="h-8 w-8" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-xl font-extrabold text-foreground">No budget created for this month.</h3>
              <p className="text-xs font-medium text-muted-foreground">
                You have not created a monthly budget plan for <span className="font-bold text-foreground">{selectedMonth}</span> yet.
              </p>
            </div>
            <Button
              onClick={() => setIsCreateOpen(true)}
              className="gap-2 rounded-xl font-bold bg-primary text-primary-foreground px-6 h-10 shadow-sm text-xs"
            >
              <PlusCircle className="h-4 w-4" /> Create {selectedMonth} Budget
            </Button>
          </Card>
        </motion.div>
      ) : (
        <>
          {/* SECTION 1: Large Budget Summary */}
          <motion.div variants={itemVariants}>
            {loading && !overview ? (
              <BudgetSummarySkeleton />
            ) : (
              <BudgetSummaryCard
                overview={overview}
                selectedMonth={selectedMonth}
                activeAccountName={activeAccountObj?.name}
              />
            )}
          </motion.div>

          {/* SECTION 2: Category Budgets List (Compact row per category) */}
          <motion.div variants={itemVariants}>
            {loading && budgets.length === 0 ? (
              <CategoryGridSkeleton />
            ) : (
              <CategoryBudgetList
                budgets={budgets}
                onAddClick={() => setIsCreateOpen(true)}
                onEditClick={(b) => setEditingBudget(b)}
                onDeleteClick={handleDeleteCategory}
              />
            )}
          </motion.div>

          {/* SECTION 3: Budget Status Buckets (Healthy / Near Limit / Exceeded) */}
          <motion.div variants={itemVariants}>
            {loading && !statusBuckets ? (
              <ActivitySkeleton />
            ) : (
              <BudgetStatusBuckets statusBuckets={statusBuckets} />
            )}
          </motion.div>

          {/* SECTION 4: Recent Budget Activity */}
          <motion.div variants={itemVariants}>
            {loading && recentActivity.length === 0 ? (
              <ActivitySkeleton />
            ) : (
              <RecentBudgetActivityPanel activity={recentActivity} />
            )}
          </motion.div>
        </>
      )}

      {/* Create & Edit Modals */}
      <CreateBudgetModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        selectedMonth={selectedMonth}
        userAccounts={userAccounts}
        onSuccess={() => {
          dataCache.current.clear();
          fetchBudgetData();
        }}
      />

      {editingBudget && (
        <EditBudgetModal
          isOpen={Boolean(editingBudget)}
          onClose={() => setEditingBudget(null)}
          budget={editingBudget}
          selectedMonth={selectedMonth}
          userAccounts={userAccounts}
          onSuccess={() => {
            dataCache.current.clear();
            fetchBudgetData();
          }}
        />
      )}
    </motion.div>
  );
}

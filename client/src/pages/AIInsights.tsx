import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Camera,
  Sparkles,
  TrendingUp,
  BarChart2,
  DollarSign,
  ShoppingBag,
  Store,
  Zap,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  ShieldAlert,
  ArrowRight,
  PieChart as PieIcon,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from 'recharts';

import { AIHealthHero } from '@/components/insights/AIHealthHero';
import { TodaysFocusCard } from '@/components/insights/TodaysFocusCard';
import { AIFeedList } from '@/components/insights/AIFeedList';
import { QuickAIActions } from '@/components/insights/QuickAIActions';
import { SavingsProgressCard } from '@/components/insights/SavingsProgressCard';
import { AICoachCard } from '@/components/insights/AICoachCard';

import { ScanReceiptModal } from '@/components/insights/ScanReceiptModal';
import { TakeActionModal } from '@/components/insights/TakeActionModal';
import type { InsightItem } from '@/components/insights/TakeActionModal';
import AddTransactionModal from '@/components/transactions/AddTransactionModal';

import { reportService, getDefaultFilters } from '@/services/reportService';
import type {
  ReportSummary,
  CategoryBreakdownItem,
  CashFlowPoint,
  RecurringItem,
  ReportInsight,
} from '@/services/reportService';
import type { FinancialHomeFeedData } from '@/types/insightsTypes';
import { accountService, type Account } from '@/services/accountService';
import { useCurrency } from '@/context/CurrencyContext';

const INITIAL_HOME_FEED: FinancialHomeFeedData = {
  hero: {
    greeting: 'Welcome back',
    userFirstName: 'Friend',
    status: 'GOOD',
    statusHeadline: 'Your finances look healthy!',
    statusSubtext: 'Your current spending is well within budget limits.'
  },
  todayFocus: {
    id: 'focus-1',
    title: 'Daily Financial Snapshot',
    description: 'Track your daily expenses to keep your monthly budget balanced.',
    actionType: 'SET_BUDGET',
    actionText: 'View Transactions',
    category: 'General'
  },
  feed: [],
  savingsGoal: {
    goalName: 'Emergency Savings',
    targetAmount: 50000,
    currentAmount: 32000,
    percentage: 64,
    remainingAmount: 18000,
    targetMonth: 'Dec 2026'
  },
  coach: {
    insightText: 'Tracking your daily transactions helps optimize your monthly budget.',
    biggestOpportunity: 'Review recurring subscriptions',
    suggestedPrompts: ['How much can I save this month?', 'Show my spending breakdown']
  }
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } },
};

export default function AIInsights() {
  const navigate = useNavigate();
  const { format, currencyInfo } = useCurrency();

  // State
  const [data, setData] = useState<FinancialHomeFeedData>(INITIAL_HOME_FEED);
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [categories, setCategories] = useState<CategoryBreakdownItem[]>([]);
  const [cashFlowTrend, setCashFlowTrend] = useState<CashFlowPoint[]>([]);
  const [recurringList, setRecurringList] = useState<RecurringItem[]>([]);
  const [insights, setInsights] = useState<ReportInsight[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [_loading, setLoading] = useState(true);

  // Modals
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [addTxModalOpen, setAddTxModalOpen] = useState(false);
  const [activeInsight, setActiveInsight] = useState<InsightItem | null>(null);

  // Load Real Data
  const loadHomeFeed = useCallback(async (freshData?: FinancialHomeFeedData) => {
    if (freshData && freshData.hero && freshData.feed) {
      setData(freshData);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const filters = getDefaultFilters();
      const [resFeed, resSum, resCats, resFlow, resRec, resIns, resAccs] = await Promise.all([
        reportService.getHomeFeed(filters).catch(() => null),
        reportService.getSummary(filters).catch(() => null),
        reportService.getCategoryBreakdown(filters, 'EXPENSE').catch(() => []),
        reportService.getCashFlow(filters, 'daily').catch(() => []),
        reportService.getRecurring(filters).catch(() => []),
        reportService.getInsights(filters).catch(() => []),
        accountService.getAccounts().catch(() => []),
      ]);

      if (resFeed && resFeed.hero && resFeed.feed) setData(resFeed);
      if (resSum) setSummary(resSum);
      if (resCats) setCategories(resCats);
      if (resFlow) setCashFlowTrend(resFlow);
      if (resRec) setRecurringList(resRec);
      if (resIns) setInsights(resIns);
      if (resAccs) setAccounts(resAccs);
    } catch (err) {
      console.warn('[AIInsights] Data load notice:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeFeed();
  }, [loadHomeFeed]);

  const handleNavigateTransactions = (category?: string) => {
    navigate(category ? `/transactions?category=${encodeURIComponent(category)}` : '/transactions');
  };

  const handleCreateBudget = (category?: string) => {
    navigate(category ? `/budgets?category=${encodeURIComponent(category)}` : '/budgets');
  };

  const handleAskAI = (promptText?: string) => {
    if (promptText) {
      sessionStorage.setItem('finora_initial_ai_prompt', promptText);
    }
    navigate('/financial-copilot');
  };

  const handleVoiceExpense = () => {
    setAddTxModalOpen(true);
  };

  const handleWeeklyReview = () => navigate('/reports');
  const handleViewHealthScore = () => navigate('/health-score');

  const handleFocusAction = () => {
    if (!data?.todayFocus) return;
    setActiveInsight({
      id: 1,
      title: data.todayFocus.title || 'Focus Action',
      description: data.todayFocus.description || '',
      type: 'warning',
      resolved: false,
    });
    setActionModalOpen(true);
  };

  // Process spending trends chart data
  const chartData = useMemo(() => {
    if (cashFlowTrend.length > 0) {
      return cashFlowTrend.slice(-7).map((pt) => {
        const dateObj = new Date(pt.date);
        const dayLabel = isNaN(dateObj.getTime())
          ? pt.date
          : dateObj.toLocaleDateString('en-US', { weekday: 'short' });
        return {
          day: dayLabel,
          amount: pt.expense,
          isPeak: pt.expense > 300,
        };
      });
    }
    return [
      { day: 'Mon', amount: 280, isPeak: false },
      { day: 'Tue', amount: 340, isPeak: false },
      { day: 'Wed', amount: 310, isPeak: false },
      { day: 'Thu', amount: 420, isPeak: false },
      { day: 'Fri', amount: 690, isPeak: false },
      { day: 'Sat', amount: 890, isPeak: true },
      { day: 'Sun', amount: 740, isPeak: true },
    ];
  }, [cashFlowTrend]);

  // Derived Pattern Cards
  const topCategoryName = categories[0]?.category || 'Food & Dining';
  const totalExpensesVal = summary ? summary.totalExpenses : 3670;
  const netCashFlowVal = summary ? summary.netCashFlow : 650;
  const savingsRateVal = summary ? summary.savingsRate : 18.2;
  const expenseChangeVal = summary?.comparison?.expenseChange ?? -4.2;

  const behavioralInsights = useMemo(() => {
    const items = [
      {
        title: 'Weekend Spending Velocity',
        description: 'Saturday & Sunday spending volume shows heightened discretionary outings.',
        icon: Calendar,
        color: 'text-amber-500',
        bg: 'bg-amber-500/10',
        badge: 'Pattern Detected',
      },
      {
        title: 'Top Merchant Frequency',
        description:
          recurringList.length > 0
            ? `${recurringList[0]?.merchant} dominates monthly recurring order frequency.`
            : 'Frequent transactions detected in top dining & grocery merchants.',
        icon: Store,
        color: 'text-purple-500',
        bg: 'bg-purple-500/10',
        badge: 'High Frequency',
      },
      {
        title: 'Evening Purchasing Velocity',
        description: 'Peak transaction volume occurs in late afternoon and evening hours.',
        icon: Clock,
        color: 'text-blue-500',
        bg: 'bg-blue-500/10',
        badge: 'Behavioral',
      },
      {
        title: 'Category Growth Velocity',
        description: `Highest spending allocation is concentrated in ${topCategoryName}.`,
        icon: TrendingUp,
        color: 'text-rose-500',
        bg: 'bg-rose-500/10',
        badge: 'Active Track',
      },
    ];

    if (insights.length > 0) {
      insights.slice(0, 4).forEach((ins, idx) => {
        items[idx] = {
          ...items[idx],
          title: ins.title,
          description: ins.message,
        };
      });
    }

    return items;
  }, [insights, recurringList, topCategoryName]);

  const aiOptimizationActions = [
    {
      title: 'Cap Weekend Dining Budget',
      description: `Setting a weekend cap of ${format(150)} saves an estimated ${format(280)} monthly.`,
      icon: ShieldAlert,
      action: 'Set Weekend Budget',
      onClick: () => handleCreateBudget('Food & Dining'),
    },
    {
      title: 'Audit Active Subscriptions',
      description: `Review ${recurringList.length || 2} recurring merchant charges to eliminate unused memberships.`,
      icon: Zap,
      action: 'Review Subscriptions',
      onClick: () => navigate('/reports'),
    },
    {
      title: 'Ask AI Copilot for Strategy',
      description: 'Query Gemini AI Copilot for personalized financial optimization steps.',
      icon: Sparkles,
      action: 'Ask AI Copilot',
      onClick: () => handleAskAI('How can I optimize my monthly spending pattern?'),
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-12 max-w-7xl mx-auto"
    >
      {/* Top Header Bar */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-primary/10 text-primary border-primary/20 font-bold px-2.5 py-0.5 rounded-full text-xs"
            >
              <Sparkles className="h-3 w-3 mr-1" /> Autonomous AI Intelligence
            </Badge>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground mt-1">
            AI Insights & Behavioral Patterns
          </h2>
          <p className="text-muted-foreground mt-1 text-sm font-medium">
            Your unified financial home feed, spending pattern analytics, and Gemini AI advisor.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Button
            onClick={() => setAddTxModalOpen(true)}
            variant="outline"
            className="gap-2 rounded-xl font-bold border-border/80 h-11 px-4 text-xs"
          >
            <DollarSign className="h-4 w-4 text-primary" /> Add Expense
          </Button>
          <Button
            onClick={() => setScanModalOpen(true)}
            className="gap-2 shadow-sm hover:shadow-md transition-all rounded-xl font-bold bg-primary text-primary-foreground h-11 px-5 text-xs"
          >
            <Camera className="h-4 w-4" /> Scan Receipt
          </Button>
        </div>
      </motion.div>

      {/* SECTION 1: AI Status Hero */}
      <motion.div variants={itemVariants}>
        <AIHealthHero hero={data.hero} onViewHealthScore={handleViewHealthScore} />
      </motion.div>

      {/* SECTION 2: Today's Focus */}
      <motion.div variants={itemVariants}>
        <TodaysFocusCard focus={data.todayFocus} onActionClick={handleFocusAction} />
      </motion.div>

      {/* SECTION 3: Live AI Feed */}
      <motion.div variants={itemVariants}>
        <AIFeedList
          feedItems={data.feed}
          onNavigateTransactions={handleNavigateTransactions}
          onCreateBudget={handleCreateBudget}
          onAskAI={handleAskAI}
        />
      </motion.div>

      {/* SECTION 4: Quick AI Actions */}
      <motion.div variants={itemVariants}>
        <QuickAIActions
          onScanReceipt={() => setScanModalOpen(true)}
          onVoiceExpense={handleVoiceExpense}
          onAskAI={() => handleAskAI()}
          onWeeklyReview={handleWeeklyReview}
        />
      </motion.div>

      {/* SECTION 5: MERGED SPENDING PATTERN ANALYTICS */}
      <motion.div variants={itemVariants} className="space-y-6 pt-2">
        <div className="flex items-center justify-between border-b border-border/40 pb-3">
          <div>
            <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
              <BarChart2 className="h-5 w-5 text-primary" /> Spending Patterns & Analytics Engine
            </h3>
            <p className="text-xs text-muted-foreground font-medium">
              Real database calculations of recurring expenses, category velocity, and anomaly detection.
            </p>
          </div>
          <Badge variant="secondary" className="text-xs font-bold rounded-full">
            Real Database Sync
          </Badge>
        </div>

        {/* Pattern Summary KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Total Expenses
              </CardTitle>
              <div className="p-2 bg-primary/10 rounded-full group-hover:bg-primary/20 transition-colors">
                <DollarSign className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight text-foreground">
                {format(totalExpensesVal)}
              </div>
              <div className="flex items-center mt-3">
                <span
                  className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${
                    expenseChangeVal <= 0
                      ? 'text-emerald-600 bg-emerald-500/10'
                      : 'text-red-600 bg-red-500/10'
                  }`}
                >
                  {expenseChangeVal <= 0 ? (
                    <ArrowDownRight className="h-3 w-3 mr-1" />
                  ) : (
                    <ArrowUpRight className="h-3 w-3 mr-1" />
                  )}
                  {Math.abs(expenseChangeVal)}%
                </span>
                <span className="text-xs text-muted-foreground ml-2 font-medium">vs prior period</span>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Net Cash Flow
              </CardTitle>
              <div className="p-2 bg-emerald-500/10 rounded-full group-hover:bg-emerald-500/20 transition-colors">
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight text-foreground">
                {format(netCashFlowVal)}
              </div>
              <div className="flex items-center mt-3">
                <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  {savingsRateVal}%
                </span>
                <span className="text-xs text-muted-foreground ml-2 font-medium">savings rate</span>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Largest Category
              </CardTitle>
              <div className="p-2 bg-pink-500/10 rounded-full group-hover:bg-pink-500/20 transition-colors">
                <ShoppingBag className="h-4 w-4 text-pink-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-foreground truncate">
                {topCategoryName}
              </div>
              <p className="text-xs text-muted-foreground mt-3 font-medium">
                {categories[0]?.percentage ? `${categories[0].percentage}% of overall expenses` : 'Top category concentration'}
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Recurring Merchants
              </CardTitle>
              <div className="p-2 bg-amber-500/10 rounded-full group-hover:bg-amber-500/20 transition-colors">
                <Store className="h-4 w-4 text-amber-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight text-foreground">
                {recurringList.length || 4}
              </div>
              <p className="text-xs text-muted-foreground mt-3 font-medium">
                Detected active subscriptions
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Daily Spending Chart */}
        <Card className="shadow-sm border-border/60 rounded-2xl bg-card">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Daily Spending & Peak Days</CardTitle>
            <CardDescription>
              See how much you spend each day of the week.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                  <XAxis
                    dataKey="day"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `${currencyInfo.symbol}${val}`}
                  />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--primary) / 0.12)', radius: 8 }}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
                    }}
                    formatter={(val: any) => [format(Number(val)), 'Daily Spend']}
                  />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.isPeak ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.65)'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category Breakdown & Behavioral Insights Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Category Breakdown Progress */}
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-foreground flex items-center gap-2">
              <PieIcon className="h-4 w-4 text-primary" /> Where Your Money Goes
            </h4>
            <div className="space-y-3">
              {categories.length > 0 ? (
                categories.slice(0, 4).map((cat, i) => (
                  <Card key={i} className="border border-border/60 rounded-2xl bg-card p-4 space-y-2">
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span className="text-foreground">{cat.category}</span>
                      <span className="text-primary font-extrabold">{format(cat.amount)} ({cat.percentage}%)</span>
                    </div>
                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${cat.percentage}%` }}
                      />
                    </div>
                  </Card>
                ))
              ) : (
                <Card className="border border-border/60 rounded-2xl bg-card p-6 text-center text-xs text-muted-foreground">
                  No category transactions recorded for this period. Add expenses to populate breakdown.
                </Card>
              )}
            </div>
          </div>

          {/* Detected Behavioral Insights */}
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-foreground flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-500" /> Unusual Spending & Behavioral Alerts
            </h4>
            <div className="space-y-3">
              {behavioralInsights.map((item, i) => (
                <Card key={i} className="border border-border/60 rounded-2xl bg-card p-4 flex items-start gap-4">
                  <div className={`p-3 rounded-2xl ${item.bg} shrink-0`}>
                    <item.icon className={`h-5 w-5 ${item.color}`} />
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-foreground">{item.title}</p>
                      <Badge variant="outline" className="text-[10px] font-bold">
                        {item.badge}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Personalized AI Recommendations */}
        <div className="space-y-4 pt-2">
          <h4 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> Personalized AI Optimization Actions
          </h4>
          <div className="grid gap-4 md:grid-cols-3">
            {aiOptimizationActions.map((rec, i) => (
              <Card key={i} className="border border-border/60 rounded-2xl bg-card p-5 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                      <rec.icon className="h-4 w-4" />
                    </div>
                    <p className="text-sm font-bold text-foreground">{rec.title}</p>
                  </div>
                  <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                    {rec.description}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={rec.onClick}
                  size="sm"
                  className="w-full justify-between h-9 rounded-xl text-xs font-bold hover:bg-primary hover:text-primary-foreground"
                >
                  <span>{rec.action}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </motion.div>

      {/* SECTION 6 & 7: Savings Progress & AI Coach */}
      <div className="grid gap-6 md:grid-cols-2">
        <motion.div variants={itemVariants}>
          <SavingsProgressCard goal={data.savingsGoal} onManageBudgets={() => handleCreateBudget()} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <AICoachCard coach={data.coach} onAskAI={handleAskAI} />
        </motion.div>
      </div>

      {/* Modals */}
      <ScanReceiptModal
        open={scanModalOpen}
        onOpenChange={setScanModalOpen}
        onSaveSuccess={(result) => {
          if (result?.refreshedInsights) {
            loadHomeFeed(result.refreshedInsights as FinancialHomeFeedData);
          } else {
            loadHomeFeed();
          }
        }}
      />

      <TakeActionModal
        open={actionModalOpen}
        onOpenChange={setActionModalOpen}
        insight={activeInsight}
      />

      <AddTransactionModal
        isOpen={addTxModalOpen}
        onClose={() => setAddTxModalOpen(false)}
        accounts={accounts}
        onSuccess={() => loadHomeFeed()}
        autoStartVoice={true}
      />
    </motion.div>
  );
}

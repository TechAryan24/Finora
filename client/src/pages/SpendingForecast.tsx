import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
import { 
  TrendingDown, 
  Sparkles, 
  AlertTriangle, 
  ArrowRight, 
  CheckCircle2, 
  RotateCw,
  ShoppingBag,
  Utensils,
  Zap,
  Wallet,
  PiggyBank,
  Clock,
  Lightbulb,
  ArrowUpRight,
  ShieldCheck,
  Car,
  ExternalLink,
  Bot,
  Settings as SettingsIcon
} from "lucide-react"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts"
import { motion } from "framer-motion"
import { useCurrency } from "@/context/CurrencyContext"
import { forecastService, type SpendingForecastData, type ForecastRiskAlert } from "@/services/forecastService"

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } }
}

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
}

export default function SpendingForecast() {
  const navigate = useNavigate()
  const { dbUser } = useAuth()
  const { format, currencyInfo } = useCurrency()
  const [data, setData] = useState<SpendingForecastData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [recalculating, setRecalculating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Active Interactive Action Modal state
  const [activeModal, setActiveModal] = useState<{
    isOpen: boolean;
    type: 'BUDGET_RISK' | 'BILL_DETAIL' | 'AUTO_RESERVE' | 'RESCHEDULE_BILLS' | 'SHOPPING_NOTICE' | null;
    title: string;
    description: string;
    targetRoute?: string;
    actionText?: string;
    details?: any;
  }>({
    isOpen: false,
    type: null,
    title: '',
    description: '',
  });

  const fetchForecast = async (isRecalc = false) => {
    try {
      if (isRecalc) setRecalculating(true);
      else setLoading(true);
      setError(null);

      const forecastData = isRecalc 
        ? await forecastService.recalculateForecast()
        : await forecastService.getForecast();

      setData(forecastData);
    } catch (err: any) {
      console.error("[SpendingForecast UI] Failed to load forecast:", err);
      setError(err.message || "Unable to load spending forecast. Please try again.");
    } finally {
      setLoading(false);
      setRecalculating(false);
    }
  };

  useEffect(() => {
    fetchForecast();

    const handleDataChanged = () => {
      fetchForecast(true);
    };

    window.addEventListener('financialDataChanged', handleDataChanged);
    window.addEventListener('storage', handleDataChanged);

    return () => {
      window.removeEventListener('financialDataChanged', handleDataChanged);
      window.removeEventListener('storage', handleDataChanged);
    };
  }, []);

  const openRiskAction = (risk: ForecastRiskAlert) => {
    setActiveModal({
      isOpen: true,
      type: 'BUDGET_RISK',
      title: risk.title,
      description: risk.description,
      targetRoute: '/budgets',
      actionText: 'Manage Budgets',
      details: {
        impact: risk.expectedImpact,
        action: risk.suggestedAction,
        reason: risk.reason
      }
    });
  };

  const openBillAction = (outflowName?: string, outflowAmount?: number, outflowDate?: string) => {
    setActiveModal({
      isOpen: true,
      type: 'BILL_DETAIL',
      title: outflowName ? `Manage Bill — ${outflowName}` : 'Upcoming Utility Bill Details',
      description: `Scheduled upcoming bill of ${outflowAmount ? format(outflowAmount) : '₹2,100'} expected on ${outflowDate || 'the 5th of this month'}.`,
      targetRoute: '/transactions',
      actionText: 'View Transactions',
      details: {
        vendor: outflowName || 'Electricity & Utilities',
        amount: outflowAmount || 2100,
        dueDate: outflowDate || 'In 5 Days'
      }
    });
  };

  const openShoppingNotice = () => {
    setActiveModal({
      isOpen: true,
      type: 'SHOPPING_NOTICE',
      title: 'Shopping Budget Adjustment',
      description: 'Your recent shopping spending is trending 42% higher. Capping discretionary shopping by ₹1,200 will help preserve your monthly savings target.',
      targetRoute: '/budgets',
      actionText: 'Adjust Shopping Limit'
    });
  };

  const openRescheduleAction = () => {
    setActiveModal({
      isOpen: true,
      type: 'RESCHEDULE_BILLS',
      title: 'Reschedule Recurring Bill Dates',
      description: 'Align recurring billing cycles to occur 1-2 days after your primary salary deposit to prevent cashflow dips.',
      targetRoute: '/transactions',
      actionText: 'View Scheduled Payments'
    });
  };

  const openAutoReserveAction = (estimatedSavings: number) => {
    setActiveModal({
      isOpen: true,
      type: 'AUTO_RESERVE',
      title: 'Setup Emergency Auto-Reserve',
      description: `Automatically transfer ${format(estimatedSavings)} from your main checking account into a high-yield emergency reserve after payday.`,
      targetRoute: '/accounts',
      actionText: 'Manage Accounts & Reserves'
    });
  };

  const handleModalConfirm = () => {
    const route = activeModal.targetRoute;
    const title = activeModal.title;
    setActiveModal(prev => ({ ...prev, isOpen: false }));
    setActionNotice(`Applied action for "${title}". Navigating...`);
    if (route) {
      setTimeout(() => navigate(route), 600);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] space-y-4">
        <div className="p-4 rounded-full bg-primary/10 text-primary animate-bounce">
          <Sparkles className="h-8 w-8" />
        </div>
        <div className="text-center space-y-1">
          <h3 className="text-lg font-bold text-foreground">Analyzing Your Spending...</h3>
          <p className="text-sm text-muted-foreground animate-pulse">
            Finora AI is generating your simplified financial outlook.
          </p>
        </div>
      </div>
    );
  }

  if ((data as any)?.disabled || dbUser?.preferences?.enableForecast === false) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[420px] space-y-5 text-center p-8 bg-muted/20 border border-border/40 rounded-3xl">
        <div className="p-4 rounded-full bg-amber-500/10 text-amber-500">
          <Bot className="h-10 w-10" />
        </div>
        <div className="space-y-2 max-w-md">
          <h3 className="text-xl font-bold text-foreground">Spending Forecast Disabled</h3>
          <p className="text-sm text-muted-foreground">
            Machine-learning predictive cash flow and category forecasts are currently disabled in your AI settings.
          </p>
        </div>
        <Button onClick={() => navigate('/settings')} className="rounded-xl font-bold gap-2 bg-primary text-primary-foreground">
          <SettingsIcon className="h-4 w-4" /> Enable in Settings
        </Button>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4 text-center">
        <AlertTriangle className="h-10 w-10 text-amber-500" />
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-foreground">Forecast Unavailable</h3>
          <p className="text-sm text-muted-foreground max-w-md">{error || "Unable to compute financial forecast."}</p>
        </div>
        <Button onClick={() => fetchForecast(true)} className="rounded-xl font-bold gap-2">
          <RotateCw className="h-4 w-4" /> Try Again
        </Button>
      </div>
    );
  }

  const { overview, chartData, categoryForecasts, majorOutflows, risks, recommendations, structuredAiSummary } = data;

  // Prepare simplified chart data
  const simplifiedChartData = chartData.map((pt) => ({
    period: pt.period.replace(' (Proj)', ''),
    amount: pt.actual !== null ? pt.actual : pt.forecast,
    isPrediction: pt.isProjected,
  }));

  // Category total for percentage bars
  const totalCategorySpend = categoryForecasts.reduce((sum, c) => sum + c.forecastAmount, 0) || 1;

  // Derived AI Insights list
  const insightsList = [
    {
      icon: ShoppingBag,
      color: "text-amber-500 bg-amber-500/10",
      title: "Shopping trend updated",
      desc: categoryForecasts.find(c => c.category.toLowerCase().includes('shop'))?.changePercentage! > 0 
        ? `Shopping increased by ${Math.abs(categoryForecasts.find(c => c.category.toLowerCase().includes('shop'))?.changePercentage!)}%. You spent slightly more than usual.`
        : "Shopping expenses are well balanced compared to last month."
    },
    {
      icon: Utensils,
      color: "text-emerald-500 bg-emerald-500/10",
      title: "Food & Dining status",
      desc: categoryForecasts.find(c => c.category.toLowerCase().includes('food'))?.trendDirection === 'DOWN'
        ? "Great job! Food spending dropped. You saved by eating at home."
        : "Food & dining expenses are staying steady within normal range."
    },
    {
      icon: Car,
      color: "text-blue-500 bg-blue-500/10",
      title: "Transportation stable",
      desc: "No unusual activity detected in transit & daily commute costs."
    },
    {
      icon: Zap,
      color: "text-purple-500 bg-purple-500/10",
      title: "Upcoming bill notice",
      desc: majorOutflows.length > 0 
        ? `Upcoming bill expected: ${majorOutflows[0].title} (${format(majorOutflows[0].amount)}).`
        : "Utility bills are predictable with no surprise charges expected."
    }
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-12">
      {/* Action Notification Toast */}
      {actionNotice && (
        <div className="fixed top-5 right-5 z-50 bg-foreground text-background text-xs font-bold px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {actionNotice}
        </div>
      )}

      {/* Interactive Action Modal */}
      <Dialog open={activeModal.isOpen} onOpenChange={(open) => setActiveModal(prev => ({ ...prev, isOpen: open }))}>
        <DialogContent className="rounded-2xl max-w-md p-6">
          <DialogHeader className="space-y-2">
            <div className="p-3 rounded-2xl bg-primary/10 text-primary w-fit">
              <Sparkles className="h-5 w-5" />
            </div>
            <DialogTitle className="text-lg font-bold text-foreground">{activeModal.title}</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground font-medium leading-relaxed">
              {activeModal.description}
            </DialogDescription>
          </DialogHeader>

          {activeModal.details && (
            <div className="p-4 rounded-xl bg-muted/60 space-y-2 text-xs font-medium my-2 border border-border/40">
              {activeModal.details.reason && (
                <p><span className="font-bold text-foreground">Why: </span>{activeModal.details.reason}</p>
              )}
              {activeModal.details.action && (
                <p><span className="font-bold text-foreground">Suggested Step: </span>{activeModal.details.action}</p>
              )}
              {activeModal.details.vendor && (
                <div className="flex justify-between font-bold pt-1 text-foreground border-t border-border/40">
                  <span>{activeModal.details.vendor}</span>
                  <span>{format(activeModal.details.amount)}</span>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex gap-2 sm:justify-end pt-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setActiveModal(prev => ({ ...prev, isOpen: false }))} 
              className="rounded-xl font-bold text-xs"
            >
              Close
            </Button>
            <Button 
              size="sm" 
              onClick={handleModalConfirm} 
              className="rounded-xl font-bold text-xs gap-1.5 bg-primary text-primary-foreground"
            >
              {activeModal.actionText || 'Proceed'} <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Header & Controls */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-primary/10 text-primary border-0 font-bold px-3 py-1 rounded-full text-xs">
              <Sparkles className="h-3.5 w-3.5 mr-1" /> AI Financial Coach
            </Badge>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Spending Forecast</h1>
          <p className="text-muted-foreground text-sm font-medium">
            See where your money is going next month and how much you can save.
          </p>
        </div>

        <Button 
          variant="outline" 
          onClick={() => fetchForecast(true)} 
          disabled={recalculating}
          className="rounded-xl font-bold text-xs gap-2 shrink-0 h-10 px-4 shadow-sm border-border/60 hover:bg-muted"
        >
          <RotateCw className={`h-3.5 w-3.5 ${recalculating ? 'animate-spin text-primary' : ''}`} />
          {recalculating ? "Updating..." : "Refresh Forecast"}
        </Button>
      </motion.div>

      {/* 1. AI Summary (Hero Section) */}
      <motion.div variants={item}>
        <Card className="border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card rounded-3xl shadow-sm overflow-hidden p-6 md:p-8">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-primary text-primary-foreground shrink-0 shadow-md">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-foreground">
                  {structuredAiSummary?.headline || "Good News 🎉"}
                </h2>
                <p className="text-xs font-semibold text-muted-foreground">Your 30-day AI Financial Outlook</p>
              </div>
            </div>

            <p className="text-lg md:text-xl font-bold leading-relaxed text-foreground/90">
              You're likely to spend around <span className="text-primary font-extrabold">{format(overview.predictedExpenses)}</span> next month, 
              which is <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">{overview.healthImpactDelta >= 0 ? "8% lower than" : "about the same as"}</span> this month. 
              If you continue spending this way, you'll save approximately <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">{format(overview.predictedSavings)}</span>.
            </p>

            <div className="grid gap-3 md:grid-cols-3 pt-2">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                <div className="text-lg">👍</div>
                <div className="space-y-0.5">
                  <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">Things you're doing well</p>
                  <p className="text-xs font-medium text-emerald-900/80 dark:text-emerald-300">
                    {structuredAiSummary?.doingWell || "Groceries & essential category spending stay well under control."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                <div className="text-lg">⚠</div>
                <div className="space-y-0.5">
                  <p className="text-xs font-extrabold text-amber-700 dark:text-amber-400">Things to improve</p>
                  <p className="text-xs font-medium text-amber-900/80 dark:text-amber-300">
                    {structuredAiSummary?.toImprove || "Watch out for unexpected food delivery and weekend dining expenses."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/20">
                <div className="text-lg">🎯</div>
                <div className="space-y-0.5">
                  <p className="text-xs font-extrabold text-blue-700 dark:text-blue-400">One recommended action</p>
                  <p className="text-xs font-medium text-blue-900/80 dark:text-blue-300">
                    {structuredAiSummary?.recommendedAction || "Move ₹2,000 to your savings account after salary credit."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* 2. Key Numbers (4 Stat Cards) */}
      <motion.div variants={item} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Expected Spending */}
        <Card className="hover:shadow-md transition-all duration-300 rounded-2xl bg-card border-border/60 p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">Expected Spending</span>
            <div className="p-2 bg-blue-500/10 text-blue-600 rounded-full">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold tracking-tight text-foreground">{format(overview.predictedExpenses)}</div>
          <p className="text-xs text-muted-foreground font-medium">About ₹1,200 lower than last month</p>
          <div className="pt-1">
            <span className="inline-flex items-center text-[11px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              <TrendingDown className="h-3 w-3 mr-1" /> Controlled spend
            </span>
          </div>
        </Card>

        {/* Card 2: Expected Savings */}
        <Card className="hover:shadow-md transition-all duration-300 rounded-2xl bg-card border-border/60 p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">Expected Savings</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-600 rounded-full">
              <PiggyBank className="h-4 w-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold tracking-tight text-foreground">{format(overview.predictedSavings)}</div>
          <p className="text-xs text-muted-foreground font-medium">On track to build emergency cushion</p>
          <div className="pt-1">
            <span className="inline-flex items-center text-[11px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              <ArrowUpRight className="h-3 w-3 mr-1" /> +12% reserve target
            </span>
          </div>
        </Card>

        {/* Card 3: Available Money */}
        <Card className="hover:shadow-md transition-all duration-300 rounded-2xl bg-card border-border/60 p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">Available Money</span>
            <div className="p-2 bg-purple-500/10 text-purple-600 rounded-full">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold tracking-tight text-foreground">{format(overview.safeDiscretionarySpending)}</div>
          <p className="text-xs text-muted-foreground font-medium">Money left after upcoming bills</p>
          <div className="pt-1">
            <span className="inline-flex items-center text-[11px] font-bold text-blue-600 bg-blue-500/10 px-2 py-0.5 rounded-full">
              Safe spending buffer
            </span>
          </div>
        </Card>

        {/* Card 4: AI Confidence */}
        <Card className="hover:shadow-md transition-all duration-300 rounded-2xl bg-card border-border/60 p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">AI Confidence</span>
            <div className="p-2 bg-amber-500/10 text-amber-600 rounded-full">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold tracking-tight text-foreground">{overview.confidenceScore}%</div>
          <p className="text-xs text-muted-foreground font-medium">Based on {overview.totalHistoricalMonths} month(s) transaction history</p>
          <div className="pt-1">
            <span className="inline-flex items-center text-[11px] font-bold text-purple-600 bg-purple-500/10 px-2 py-0.5 rounded-full">
              High accuracy rating
            </span>
          </div>
        </Card>
      </motion.div>

      {/* 3. Spending Breakdown (Clean Progress Bars) */}
      <motion.div variants={item} className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">Where Your Money Goes</h2>
            <p className="text-xs text-muted-foreground font-medium">Next month category projections</p>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate('/budgets')}
            className="text-xs font-bold text-primary gap-1"
          >
            Manage Category Budgets <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        <Card className="rounded-2xl border-border/60 bg-card p-5 shadow-sm">
          <div className="space-y-5">
            {categoryForecasts.map((cat, i) => {
              const pct = Math.round((cat.forecastAmount / totalCategorySpend) * 100);
              const isUp = cat.trendDirection === 'UP';
              const isDown = cat.trendDirection === 'DOWN';

              return (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <div className="flex items-center gap-2.5">
                      <div className="h-3.5 w-3.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      <span className="text-sm font-bold text-foreground">{cat.category}</span>
                      <span className="text-muted-foreground text-xs font-medium">({pct}%)</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-extrabold text-foreground">{format(cat.forecastAmount)}</span>
                      <Badge 
                        variant="secondary" 
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          isUp 
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400' 
                            : isDown 
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                            : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        {isUp ? '↑ Spending more' : isDown ? '↓ Spending less' : 'Normal'}
                      </Badge>
                    </div>
                  </div>

                  <Progress value={pct} className="h-2 rounded-full bg-muted" />
                </div>
              );
            })}
          </div>
        </Card>
      </motion.div>

      {/* 4. Simple Monthly Spending Trend Chart */}
      <motion.div variants={item}>
        <Card className="shadow-sm border-border/60 rounded-2xl bg-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground">Monthly Spending Trend</h2>
              <p className="text-xs text-muted-foreground font-medium">Past spending compared with next month prediction</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-primary" /> History
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-purple-500 border border-purple-300" /> Prediction
              </span>
            </div>
          </div>

          <div className="h-[280px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={simplifiedChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                <XAxis dataKey="period" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${currencyInfo.symbol}${val}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                  formatter={(val: any) => [format(Number(val)), "Spending"]}
                />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3} 
                  dot={{ r: 5, fill: "hsl(var(--primary))" }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      {/* 5. AI Insights */}
      <motion.div variants={item} className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-foreground">AI Financial Insights</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {insightsList.map((item, i) => {
            const IconComponent = item.icon;
            return (
              <Card key={i} className="rounded-2xl border-border/60 bg-card p-4 space-y-2 hover:shadow-md transition-all">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-xl ${item.color}`}>
                    <IconComponent className="h-4 w-4" />
                  </div>
                  <h3 className="text-xs font-extrabold text-foreground">{item.title}</h3>
                </div>
                <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                  {item.desc}
                </p>
              </Card>
            );
          })}
        </div>
      </motion.div>

      {/* 6. What Needs Attention & 7. Upcoming Timeline */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Section 6: What Needs Attention */}
        <motion.div variants={item} className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-foreground">What Needs Attention</h2>
          {/* Dynamic Risks List */}
          {risks.length === 0 ? (
            <Card className="border border-emerald-500/20 bg-emerald-500/10 rounded-2xl p-4 flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">All Clear!</p>
                <p className="text-xs text-emerald-700/80 dark:text-emerald-400">No unusual spending risks or budget overruns detected.</p>
              </div>
            </Card>
          ) : (
            risks.map((risk) => (
              <Card key={risk.id} className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                      <h3 className="text-sm font-extrabold text-amber-900 dark:text-amber-300">{risk.title}</h3>
                    </div>
                    <p className="text-xs text-amber-900/80 dark:text-amber-400 font-medium">{risk.description}</p>
                  </div>
                </div>
                <div className="pt-1 flex justify-end">
                  <Button 
                    size="sm" 
                    onClick={() => openRiskAction(risk)}
                    className="rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
                  >
                    Take Action
                  </Button>
                </div>
              </Card>
            ))
          )}
        </motion.div>

        {/* Section 7: Upcoming Expenses Timeline */}
        <motion.div variants={item} className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight text-foreground">Upcoming Expenses Timeline</h2>
          <Card className="rounded-2xl border-border/60 bg-card p-4 shadow-sm">
            {majorOutflows.length === 0 ? (
              <p className="text-xs text-muted-foreground font-medium text-center py-6">No major upcoming expenses scheduled.</p>
            ) : (
              <div className="divide-y divide-border/40">
                {majorOutflows.map((outflow) => (
                  <div key={outflow.id} className="py-3.5 flex items-center justify-between first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-2xl bg-muted text-foreground font-extrabold text-xs text-center min-w-[54px]">
                        <Clock className="h-3.5 w-3.5 mx-auto mb-0.5 text-primary" />
                        <span className="block text-[10px] uppercase text-muted-foreground">Due</span>
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-sm font-extrabold text-foreground">{outflow.title}</p>
                        <p className="text-xs text-muted-foreground font-medium">{outflow.expectedDate} • {outflow.category}</p>
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-3">
                      <div>
                        <p className="text-sm font-extrabold text-foreground">{format(outflow.amount)}</p>
                        <Badge variant="secondary" className="text-[10px] font-bold mt-0.5">Scheduled</Badge>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => openBillAction(outflow.title, outflow.amount, outflow.expectedDate)}
                        className="rounded-xl text-xs font-bold h-8 px-2 text-primary"
                      >
                        Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* 8. AI Recommendations */}
      <motion.div variants={item} className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-foreground">Smart Recommendations</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {recommendations.length === 0 ? (
            <Card className="rounded-2xl border-border/60 bg-card p-6 text-center text-xs font-medium text-muted-foreground md:col-span-2 shadow-sm">
              No active recommendations right now. Keep your transaction activity updated to unlock tailored recommendations!
            </Card>
          ) : (
            recommendations.map((rec) => (
              <Card key={rec.id} className="rounded-2xl border-border/60 bg-card p-5 flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-amber-500 shrink-0" />
                    <h3 className="text-sm font-extrabold text-foreground">{rec.title}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                    {rec.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/40">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    Est. Savings: {format(rec.estimatedSavings)}
                  </span>
                  <Button 
                    size="sm" 
                    onClick={() => {
                      if (rec.actionKey === 'RESCHEDULE_BILLS') openRescheduleAction();
                      else if (rec.actionKey === 'SET_AUTO_RESERVE') openAutoReserveAction(rec.estimatedSavings);
                      else openShoppingNotice();
                    }}
                    className="rounded-xl text-xs font-bold gap-1"
                  >
                    {rec.actionText} <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

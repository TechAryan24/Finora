import { useState, useEffect, useMemo } from "react"
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet, 
  Calendar, 
  Sparkles, 
  Zap, 
  MoreVertical, 
  ArrowRight,
  Inbox
} from "lucide-react"
import { 
  Bar, 
  BarChart, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip, 
  LineChart, 
  Line, 
  CartesianGrid, 
  Legend 
} from "recharts"
import { motion } from "framer-motion"
import { useCurrency } from "@/context/CurrencyContext"
import { useAuth } from "@/context/AuthContext"
import { accountService, type Account } from "@/services/accountService"
import { transactionService, type Transaction } from "@/services/transactionService"
import { reportService } from "@/services/reportService"
import { financialCalculator } from "@/services/financialCalculator"
import { format as formatDate, parseISO } from "date-fns"
import { Link } from "react-router-dom"
import { Loader } from "@/components/ui/Loader"

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } }
}

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 280, damping: 24 } }
}

export default function Dashboard() {
  const { format, currencyInfo } = useCurrency()
  const { dbUser } = useAuth()

  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [serverHealthScore, setServerHealthScore] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true)
        const [accs, txs, healthRes] = await Promise.all([
          accountService.getAccounts(),
          transactionService.getTransactions(),
          reportService.getHealthScore().catch(() => null)
        ])
        setAccounts(Array.isArray(accs) ? accs : [])
        setTransactions(Array.isArray(txs) ? txs : (txs?.data || []))
        if (healthRes && typeof healthRes.score === 'number') {
          setServerHealthScore(healthRes.score)
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err)
      } finally {
        setLoading(false)
      }
    }
    loadDashboardData()

    const handleRefresh = () => loadDashboardData()
    window.addEventListener('financialDataChanged', handleRefresh)
    return () => window.removeEventListener('financialDataChanged', handleRefresh)
  }, [])

  // Active accounts only from Database
  const activeAccounts = useMemo(() => accounts.filter(a => !a.isArchived), [accounts])

  // Single Source of Truth derived metrics from Database
  const totalBalance = useMemo(
    () => financialCalculator.calculateTotalBalance(activeAccounts, transactions),
    [activeAccounts, transactions]
  )
  const totalIncome = useMemo(
    () => financialCalculator.calculateTotalIncome(transactions),
    [transactions]
  )
  const totalExpenses = useMemo(
    () => financialCalculator.calculateTotalExpenses(transactions),
    [transactions]
  )

  // Calculate dynamic AI Health Score from reportService API or database ratio formula
  const aiHealthScore = useMemo(() => {
    if (serverHealthScore !== null && serverHealthScore !== undefined) {
      return serverHealthScore
    }
    if (totalIncome === 0 && totalExpenses === 0) return 80

    const savingsRatio = totalIncome > 0 ? Math.max(0, ((totalIncome - totalExpenses) / totalIncome) * 100) : 0
    const accountBonus = Math.min(10, activeAccounts.length * 2)
    const score = Math.round(55 + (savingsRatio * 0.35) + accountBonus)

    return Math.min(99, Math.max(35, score))
  }, [serverHealthScore, totalIncome, totalExpenses, activeAccounts])

  // STRICT DATABASE CALCULATIONS: Revenue & Expenses Dual Line Chart
  const monthlyComparisonData = useMemo(() => {
    if (!transactions || transactions.length === 0) {
      return []
    }

    // Filter valid dated transactions and sort chronologically
    const validTxns = transactions.filter(t => t.date).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    )

    if (validTxns.length === 0) return []

    // Check date span: if all transactions are within same month, group by Day ("MMM d"), else by Month ("MMM yyyy")
    const dates = validTxns.map(t => new Date(t.date).getTime()).filter(t => !isNaN(t))
    const minDate = dates.length > 0 ? new Date(Math.min(...dates)) : new Date()
    const maxDate = dates.length > 0 ? new Date(Math.max(...dates)) : new Date()
    
    const isSingleMonth = minDate.getMonth() === maxDate.getMonth() && minDate.getFullYear() === maxDate.getFullYear()

    const map = new Map<string, { month: string; Revenue: number; Expenses: number }>()

    for (const t of validTxns) {
      const dateObj = typeof t.date === 'string' ? parseISO(t.date) : new Date(t.date)
      if (isNaN(dateObj.getTime())) continue

      const key = isSingleMonth ? formatDate(dateObj, 'MMM d') : formatDate(dateObj, 'MMM yyyy')

      if (!map.has(key)) {
        map.set(key, { month: key, Revenue: 0, Expenses: 0 })
      }
      const entry = map.get(key)!
      const amt = Math.abs(t.amount || 0)

      if (t.type === 'INCOME') {
        entry.Revenue += amt
      } else if (t.type === 'EXPENSE') {
        entry.Expenses += amt
      }
    }

    return Array.from(map.values())
  }, [transactions])

  // STRICT DATABASE CALCULATIONS: Category Spending Breakdown for Bar Chart
  const categoryData = useMemo(() => {
    if (!transactions || transactions.length === 0) return []

    const catMap = new Map<string, number>()
    const expenseTxns = transactions.filter(t => t.type === 'EXPENSE')

    for (const t of expenseTxns) {
      const cat = t.category || 'General'
      catMap.set(cat, (catMap.get(cat) || 0) + Math.abs(t.amount || 0))
    }

    return Array.from(catMap.entries())
      .map(([category, value]) => ({
        category,
        amount: Math.round(value * 100) / 100
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6)
  }, [transactions])

  // Sorted Recent Transactions strictly from Database (Newest first)
  const sortedRecentTransactions = useMemo(() => {
    return financialCalculator.sortTransactionsByDateDesc(transactions).slice(0, 5)
  }, [transactions])

  // Dynamic 100% Database-Driven AI Insights
  const dynamicAIInsights = useMemo(() => {
    if (!transactions || transactions.length === 0) {
      return [
        {
          title: "No Transactions Logged",
          severity: "Info",
          badgeStyle: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
          description: "Connect an account or add your first transaction to unlock AI-powered insights."
        }
      ]
    }

    const insights: Array<{ title: string; severity: string; badgeStyle: string; description: string }> = []

    // 1. Net Cashflow / Savings Rate
    const netCashflow = totalIncome - totalExpenses
    if (totalIncome > 0) {
      const savingsRate = Math.max(0, Math.round(((totalIncome - totalExpenses) / totalIncome) * 100))
      const isPositive = netCashflow >= 0
      insights.push({
        title: isPositive ? "Monthly Savings" : "Higher Expenses Alert",
        severity: isPositive ? "High" : "Critical",
        badgeStyle: isPositive 
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
          : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
        description: isPositive
          ? `You have saved ${format(netCashflow)} (${savingsRate}% savings rate) this month.`
          : `Expenses exceed income by ${format(Math.abs(netCashflow))}. Try reviewing non-essential purchases.`
      })
    } else if (totalExpenses > 0) {
      insights.push({
        title: "Monthly Expenses",
        severity: "Medium",
        badgeStyle: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
        description: `Total expenses stand at ${format(totalExpenses)} based on your recent activity.`
      })
    }

    // 2. Largest Category Expense
    if (categoryData.length > 0) {
      const topCat = categoryData[0]
      const catShare = totalExpenses > 0 ? Math.round((topCat.amount / totalExpenses) * 100) : 0
      insights.push({
        title: "Top Category Spend",
        severity: catShare > 35 ? "High" : "Medium",
        badgeStyle: catShare > 35
          ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
          : "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
        description: `Your highest spend category is ${topCat.category} at ${format(topCat.amount)}${catShare > 0 ? ` (${catShare}% of spending)` : ''}.`
      })
    }

    // 3. Single Largest Transaction
    const expenseTxns = transactions.filter(t => t.type === 'EXPENSE')
    if (expenseTxns.length > 0) {
      const largest = [...expenseTxns].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))[0]
      const merchantName = largest.merchant || largest.description || largest.category || 'Transaction'
      insights.push({
        title: `Highest Purchase: ${merchantName}`,
        severity: "Info",
        badgeStyle: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
        description: `Highest purchase is ${format(Math.abs(largest.amount))} on ${largest.date ? formatDate(new Date(largest.date), 'MMM d, yyyy') : 'N/A'}.`
      })
    }

    // 4. Financial Health Score
    if (dbUser?.preferences?.enableHealthScore !== false) {
      insights.push({
        title: "Financial Health Score",
        severity: "Optimal",
        badgeStyle: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
        description: `Your health score is ${aiHealthScore}/100 based on your savings.`
      })
    } else {
      insights.push({
        title: "Financial Health Score (Disabled)",
        severity: "Info",
        badgeStyle: "bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-400",
        description: `Financial Health Score is turned off in Settings.`
      })
    }

    return insights
  }, [transactions, totalIncome, totalExpenses, categoryData, aiHealthScore, format])

  const currentDateString = useMemo(() => {
    return formatDate(new Date(), 'MMM dd, yyyy')
  }, [])

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
        <Loader size={42} />
        <p className="text-xs font-bold text-muted-foreground animate-pulse">Loading financial intelligence dashboard...</p>
      </div>
    )
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-7 pb-10">
      
      {/* Top Header Row */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Dashboard Overview
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mt-0.5">
            Monitor your financial performance and AI-driven insights
          </p>
        </div>

        {/* Current Date Pill */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#111726] border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-semibold text-slate-700 dark:text-slate-300 w-max">
          <Calendar className="h-4 w-4 text-[#4F46E5]" />
          <span>{currentDateString}</span>
        </div>
      </motion.div>

      {/* 4 Pastel Tinted Stat Cards (Database Derived) */}
      <motion.div variants={item} className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* Card 1: Total Balance */}
        <div className="p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 shadow-sm hover:shadow-md transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Total Balance</span>
            <div className="w-9 h-9 rounded-full bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-sm font-bold">
              {currencyInfo.symbol}
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {format(totalBalance)}
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight className="h-3.5 w-3.5" />
              <span>Database Derived</span>
              <span className="text-slate-400 dark:text-slate-500 font-normal ml-1">opening + net</span>
            </div>
          </div>
        </div>

        {/* Card 2: Revenue / Income */}
        <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 shadow-sm hover:shadow-md transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Revenue (Income)</span>
            <div className="w-9 h-9 rounded-full bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-sm font-bold">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {format(totalIncome)}
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight className="h-3.5 w-3.5" />
              <span>{transactions.filter(t => t.type === 'INCOME').length} income records</span>
            </div>
          </div>
        </div>

        {/* Card 3: Total Expenses */}
        <div className="p-5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 shadow-sm hover:shadow-md transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Total Expenses</span>
            <div className="w-9 h-9 rounded-full bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 flex items-center justify-center shadow-sm font-bold">
              <ArrowDownRight className="h-4 w-4 text-rose-500" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {format(totalExpenses)}
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs font-bold text-rose-600 dark:text-rose-400">
              <ArrowDownRight className="h-3.5 w-3.5" />
              <span>{transactions.filter(t => t.type === 'EXPENSE').length} expense records</span>
            </div>
          </div>
        </div>

        {/* Card 4: Active Accounts & Health */}
        <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50 shadow-sm hover:shadow-md transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Active Accounts</span>
            <div className="w-9 h-9 rounded-full bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-sm font-bold">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {activeAccounts.length}
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs font-bold text-amber-600 dark:text-amber-400">
              <Zap className="h-3.5 w-3.5 fill-current" />
              <span>Health Score: {aiHealthScore}/100</span>
            </div>
          </div>
        </div>

      </motion.div>

      {/* Middle Row: Dual Charts (100% Real Database Calculations) */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Chart: Revenue & Expenses (Line Chart strictly from Database) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#111726] border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Revenue & Expenses</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">Calculated directly from database transaction records</p>
            </div>
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60">
              Live Database Data
            </span>
          </div>

          <div className="h-[280px] w-full pt-2">
            {monthlyComparisonData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} opacity={0.6} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `${currencyInfo.symbol}${val >= 1000 ? `${Math.round(val / 1000)}k` : val}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#1e293b", borderColor: "#334155", borderRadius: "12px", color: "#fff", fontSize: "12px" }} 
                    formatter={(value: any) => [format(Number(value)), '']}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle" 
                    formatter={(val) => <span className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1">{val}</span>} 
                  />
                  <Line type="monotone" dataKey="Expenses" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 7 }} />
                  <Line type="monotone" dataKey="Revenue" stroke="#2563EB" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 7 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50/60 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 space-y-2">
                <Inbox className="h-8 w-8 text-slate-400" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No database transactions recorded yet</p>
                <p className="text-xs text-slate-400 max-w-sm">Add transactions to your accounts to visualize actual revenue and expense curves.</p>
                <Link to="/transactions" className="pt-2 text-xs font-bold text-[#4F46E5] hover:underline flex items-center gap-1">
                  <span>Add Transaction</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Chart: Spending by Category (Bar Chart strictly from Database) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#111726] border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Spending by Category</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">Database expense category breakdown</p>
            </div>
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60">
              Live Database Data
            </span>
          </div>

          <div className="h-[280px] w-full pt-2">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} opacity={0.6} />
                  <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `${currencyInfo.symbol}${val >= 1000 ? `${Math.round(val / 1000)}k` : val}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#1e293b", borderColor: "#334155", borderRadius: "12px", color: "#fff", fontSize: "12px" }}
                    formatter={(val: any) => [format(Number(val)), 'Amount']}
                  />
                  <Bar dataKey="amount" fill="#2563EB" radius={[8, 8, 0, 0]} maxBarSize={45} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50/60 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 space-y-2">
                <Inbox className="h-8 w-8 text-slate-400" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No expense categories found</p>
                <p className="text-xs text-slate-400 max-w-xs">Expense transactions will automatically populate your spending breakdown here.</p>
              </div>
            )}
          </div>
        </div>

      </motion.div>

      {/* Bottom Row: AI Insights & Recent Transactions */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: AI-Powered Insights */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#111726] border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                  <Sparkles className="h-4 w-4 fill-current" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">AI-Powered Insights</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Generated from your database transactions</p>
                </div>
              </div>
              
              <Link to="/ai-insights" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Stack of AI Insight Cards (100% Dynamic Database Driven) */}
            <div className="space-y-3">
              {dynamicAIInsights.map((ins, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-slate-900 dark:text-white">{ins.title}</span>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${ins.badgeStyle}`}>
                      {ins.severity}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                    {ins.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Recent Transactions Table (Strictly from Database) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#111726] border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Recent Transactions</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Latest activity strictly from database records</p>
            </div>
            <Link to="/transactions" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
              View All
            </Link>
          </div>

          {/* Transactions Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">
                  <th className="pb-3 pl-1">Transaction</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Amount</th>
                  <th className="pb-3 pr-1 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                {sortedRecentTransactions.length > 0 ? (
                  sortedRecentTransactions.map((tx, idx) => {
                    const isIncome = tx.type === 'INCOME'
                    const formattedDate = tx.date ? formatDate(new Date(tx.date), 'MMM d, yyyy') : 'N/A'

                    return (
                      <tr key={tx.id || idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-900/40 transition-colors">
                        <td className="py-3.5 pl-1">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold shrink-0 ${
                              isIncome ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}>
                              {isIncome ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                            </div>
                            <div className="truncate max-w-[160px]">
                              <p className="font-bold text-slate-900 dark:text-white truncate">{tx.merchant || tx.description || 'Transaction'}</p>
                              <p className="text-[10px] text-slate-400 font-normal">{tx.id ? `ID-${String(tx.id).slice(0, 6)}` : `TXN-${1000 + idx}`}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 text-slate-600 dark:text-slate-300 font-semibold">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px]">
                            {tx.category || 'General'}
                          </span>
                        </td>

                        <td className="py-3.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {formattedDate}
                        </td>

                        <td className="py-3.5">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            isIncome
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                          }`}>
                            Completed
                          </span>
                        </td>

                        <td className={`py-3.5 text-right font-extrabold ${
                          isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'
                        }`}>
                          {isIncome ? '+' : '-'}{format(Math.abs(tx.amount))}
                        </td>

                        <td className="py-3.5 pr-1 text-center text-slate-400 cursor-pointer">
                          <MoreVertical className="h-4 w-4 inline" />
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 text-xs font-semibold">
                      No transaction records in database yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </motion.div>

    </motion.div>
  )
}

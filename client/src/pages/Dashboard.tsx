import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowDownRight, ArrowUpRight, DollarSign, Wallet, ArrowRightLeft, Loader2, CalendarOff } from "lucide-react"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { motion } from "framer-motion"
import { useCurrency } from "@/context/CurrencyContext"
import { accountService, type Account } from "@/services/accountService"
import { transactionService, type Transaction } from "@/services/transactionService"
import { financialCalculator } from "@/services/financialCalculator"
import { format as formatDate, parseISO } from "date-fns"

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
}

export default function Dashboard() {
  const { format, currencyInfo } = useCurrency()

  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true)
        const [accs, txs] = await Promise.all([
          accountService.getAccounts(),
          transactionService.getTransactions()
        ])
        setAccounts(Array.isArray(accs) ? accs : [])
        setTransactions(Array.isArray(txs) ? txs : (txs?.data || []))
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

  // Active accounts only
  const activeAccounts = useMemo(() => accounts.filter(a => !a.isArchived), [accounts])

  // Single Source of Truth derived metrics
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

  // Real Monthly Aggregation for Spending Overview Chart
  const { chartData, hasEnoughHistory } = useMemo(() => {
    const expenseTxns = transactions.filter(t => t.type === 'EXPENSE')
    const monthMap = new Map<string, number>()

    for (const t of expenseTxns) {
      if (!t.date) continue
      const dateObj = typeof t.date === 'string' ? parseISO(t.date) : new Date(t.date)
      if (isNaN(dateObj.getTime())) continue
      const key = formatDate(dateObj, 'MMM yyyy')
      monthMap.set(key, (monthMap.get(key) || 0) + Math.abs(t.amount || 0))
    }

    const entries = Array.from(monthMap.entries()).map(([name, total]) => ({
      name,
      total: Math.round(total * 100) / 100
    }))

    return {
      chartData: entries,
      hasEnoughHistory: entries.length >= 2
    }
  }, [transactions])

  // Sorted Recent Transactions (Newest first)
  const sortedRecentTransactions = useMemo(() => {
    return financialCalculator.sortTransactionsByDateDesc(transactions).slice(0, 5)
  }, [transactions])

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-8">
      <motion.div variants={item} className="flex flex-col gap-1">
        <h2 className="text-3xl font-bold tracking-tight">Overview</h2>
        <p className="text-muted-foreground text-sm font-medium">Your financial summary for the current period.</p>
      </motion.div>

      <motion.div variants={item} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Balance Card */}
        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Balance</CardTitle>
            <div className="p-2 bg-emerald-500/10 rounded-full group-hover:bg-emerald-500/20 transition-colors">
              <DollarSign className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">{format(totalBalance)}</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                Opening + Net
              </span>
              <span className="text-xs text-muted-foreground ml-2 font-medium">Database derived</span>
            </div>
          </CardContent>
        </Card>
        
        {/* Total Income Card */}
        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Income</CardTitle>
            <div className="p-2 bg-emerald-500/10 rounded-full group-hover:bg-emerald-500/20 transition-colors">
              <ArrowUpRight className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">{format(totalIncome)}</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                Income type only
              </span>
              <span className="text-xs text-muted-foreground ml-2 font-medium">from active records</span>
            </div>
          </CardContent>
        </Card>

        {/* Total Expenses Card */}
        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Expenses</CardTitle>
            <div className="p-2 bg-destructive/10 rounded-full group-hover:bg-destructive/20 transition-colors">
              <ArrowDownRight className="h-4 w-4 text-destructive" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">{format(totalExpenses)}</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-destructive bg-destructive/10 px-2 py-0.5 rounded-full">
                <ArrowDownRight className="h-3 w-3 mr-1" />
                Expense type sum
              </span>
              <span className="text-xs text-muted-foreground ml-2 font-medium">from active records</span>
            </div>
          </CardContent>
        </Card>

        {/* Active Accounts Card */}
        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Accounts</CardTitle>
            <div className="p-2 bg-primary/10 rounded-full group-hover:bg-primary/20 transition-colors">
              <Wallet className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">{activeAccounts.length}</div>
            <p className="text-xs text-muted-foreground mt-3 font-medium">
              Active connected accounts
            </p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item} className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Spending Overview Chart Card */}
        <Card className="col-span-4 shadow-sm border-border/60 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-lg">Spending Overview</CardTitle>
            <CardDescription>Monthly expense aggregation from SQL records.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            {hasEnoughHistory ? (
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${currencyInfo.symbol}${value}`} />
                    <Tooltip
                      cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }}
                      contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "12px", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                      itemStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                    />
                    <Bar dataKey="total" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} maxBarSize={45} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[350px] flex flex-col items-center justify-center text-center p-6 space-y-3 bg-muted/20 rounded-xl border border-dashed border-border/60">
                <div className="p-3 bg-muted rounded-full">
                  <CalendarOff className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">Not enough transaction history.</h4>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                    At least two months of expense transaction history are required to generate comparative monthly spending trends.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Recent Transactions Card */}
        <Card className="col-span-3 shadow-sm border-border/60 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-lg">Recent Transactions</CardTitle>
            <CardDescription>
              {transactions.length > 0 ? `Showing ${Math.min(5, transactions.length)} of ${transactions.length} transactions.` : 'No transactions recorded.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sortedRecentTransactions.length > 0 ? (
              <div className="space-y-6">
                {sortedRecentTransactions.map((transaction, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    key={transaction.id} 
                    className="flex items-center group transition-colors"
                  >
                    <div className="p-3 rounded-full bg-muted border border-border flex items-center justify-center">
                      <ArrowRightLeft className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                    <div className="ml-4 space-y-1 flex-1 min-w-0">
                      <p className="text-sm font-semibold leading-none truncate">{transaction.merchant || transaction.description || 'Transaction'}</p>
                      <p className="text-xs font-medium text-muted-foreground truncate">{transaction.category}</p>
                    </div>
                    <div className={`ml-auto font-bold ${transaction.type === 'INCOME' ? 'text-emerald-500' : 'text-foreground'}`}>
                      {transaction.type === 'INCOME' ? '+' : '-'}{format(Math.abs(transaction.amount))}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground text-sm font-semibold">
                No recent transactions in database.
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}

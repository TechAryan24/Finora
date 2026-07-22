// @ts-nocheck
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ResponsiveContainer, Tooltip, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts"
import { motion } from "framer-motion"
import { ArrowDownRight, ArrowUpRight, TrendingUp, Wallet, ArrowRightLeft } from "lucide-react"

const expenseData = [
  { name: "Housing", value: 1500 },
  { name: "Food", value: 600 },
  { name: "Transport", value: 300 },
  { name: "Entertainment", value: 200 },
  { name: "Utilities", value: 250 },
]

const trendData = [
  { month: "Jan", income: 3000, expense: 2400 },
  { month: "Feb", income: 3200, expense: 2100 },
  { month: "Mar", income: 3100, expense: 2500 },
  { month: "Apr", income: 3400, expense: 2200 },
  { month: "May", income: 3300, expense: 2300 },
  { month: "Jun", income: 3500, expense: 2100 },
]

const topExpenses = [
  { id: 1, name: "Apple Store", category: "Shopping", amount: 1200, date: "Jun 15" },
  { id: 2, name: "Delta Airlines", category: "Travel", amount: 850, date: "Jun 02" },
  { id: 3, name: "Whole Foods", category: "Groceries", amount: 320, date: "Jun 20" },
  { id: 4, name: "Con Edison", category: "Utilities", amount: 180, date: "Jun 05" },
]

const COLORS = ['hsl(var(--primary))', 'hsl(210 40% 90%)', 'hsl(var(--accent))', 'hsl(var(--warning))', 'hsl(var(--destructive))']

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
}

export default function Reports() {
  const totalExpenses = expenseData.reduce((acc, curr) => acc + curr.value, 0)
  const totalIncome = 3500 // mock from Jun
  const netFlow = totalIncome - totalExpenses

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-8">
      <motion.div variants={item} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Financial Reports</h2>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Deep dive into your financial analytics and trends.</p>
        </div>
      </motion.div>

      {/* KPI Cards Row */}
      <motion.div variants={item} className="grid gap-6 md:grid-cols-3">
        <Card className="shadow-sm border-border/60 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 rounded-2xl group">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Total Income</CardTitle>
            <div className="p-2 bg-emerald-500/10 rounded-full group-hover:bg-emerald-500/20 transition-colors">
              <ArrowUpRight className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">${totalIncome.toLocaleString()}</div>
            <p className="text-xs font-semibold text-emerald-500 mt-2 bg-emerald-500/10 w-max px-2 py-1 rounded-md">
              +4.5% <span className="text-muted-foreground font-normal ml-1">vs last month</span>
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-border/60 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 rounded-2xl group">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Total Expenses</CardTitle>
            <div className="p-2 bg-destructive/10 rounded-full group-hover:bg-destructive/20 transition-colors">
              <ArrowDownRight className="h-4 w-4 text-destructive" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">${totalExpenses.toLocaleString()}</div>
            <p className="text-xs font-semibold text-emerald-500 mt-2 bg-emerald-500/10 w-max px-2 py-1 rounded-md">
              -2.1% <span className="text-muted-foreground font-normal ml-1">vs last month</span>
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-border/60 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 rounded-2xl group bg-primary text-primary-foreground">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-primary-foreground/80 uppercase tracking-wider">Net Cash Flow</CardTitle>
            <div className="p-2 bg-background/20 rounded-full">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-white">${netFlow.toLocaleString()}</div>
            <p className="text-xs font-medium text-primary-foreground/80 mt-2">
              You are saving 18% of your income.
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Charts Row */}
      <motion.div variants={item} className="grid gap-6 md:grid-cols-7">
        
        {/* Trend Line Chart */}
        <Card className="col-span-4 shadow-sm border-border/60 rounded-2xl">
          <CardHeader>
            <CardTitle>Cash Flow Trend</CardTitle>
            <CardDescription>Income vs Expenses over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "12px", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                    itemStyle={{ fontWeight: 600 }}
                  />
                  <Line type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="expense" name="Expense" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Expense Category Donut Chart */}
        <Card className="col-span-3 shadow-sm border-border/60 rounded-2xl">
          <CardHeader>
            <CardTitle>Expenses by Category</CardTitle>
            <CardDescription>Where your money went this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {expenseData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "12px", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                    itemStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                    formatter={(value: number) => `$${value}`}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Total</span>
                <span className="text-2xl font-bold text-foreground">${totalExpenses}</span>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3 mt-4">
              {expenseData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2 bg-muted/40 px-3 py-1 rounded-full border border-border/50 hover:bg-muted/60 transition-colors">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-xs font-semibold text-muted-foreground">{entry.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Top Expenses List */}
      <motion.div variants={item}>
        <Card className="shadow-sm border-border/60 rounded-2xl">
          <CardHeader>
            <CardTitle>Largest Transactions This Month</CardTitle>
            <CardDescription>Your biggest expenses grouped by vendor</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {topExpenses.map((expense) => (
                <div key={expense.id} className="flex items-center gap-4 p-4 rounded-xl border border-border/50 bg-muted/10 hover:bg-muted/30 transition-colors">
                  <div className="p-3 bg-destructive/10 rounded-full">
                    <Wallet className="h-4 w-4 text-destructive" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold leading-none mb-1">{expense.name}</p>
                    <p className="text-[11px] text-muted-foreground font-semibold">{expense.date} • {expense.category}</p>
                  </div>
                  <p className="text-sm font-bold text-foreground">${expense.amount.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  TrendingUp, 
  DollarSign, 
  Sparkles, 
  AlertTriangle, 
  Calendar, 
  ArrowRight, 
  ShoppingBag, 
  FileText, 
  Plane, 
  Tv, 
  CheckCircle2, 
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react"
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { motion } from "framer-motion"
import { useCurrency } from "@/context/CurrencyContext"

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } }
}

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
}

const FORECAST_CHART_DATA = [
  { month: "Jan", actual: 2400, forecast: null },
  { month: "Feb", actual: 2800, forecast: null },
  { month: "Mar", actual: 3100, forecast: null },
  { month: "Apr", actual: 2900, forecast: null },
  { month: "May", actual: 3400, forecast: 3400 },
  { month: "Jun (Proj)", actual: null, forecast: 3150 },
  { month: "Jul (Proj)", actual: null, forecast: 2950 },
  { month: "Aug (Proj)", actual: null, forecast: 2800 },
]

export default function SpendingForecast() {
  const { format, currencyInfo } = useCurrency()

  const categoryForecastCards = [
    { name: "Food", forecasted: format(620), trend: "+4%", isUp: true, icon: ShoppingBag, color: "text-pink-500", bg: "bg-pink-500/10" },
    { name: "Shopping", forecasted: format(410), trend: "-8%", isUp: false, icon: Sparkles, color: "text-purple-500", bg: "bg-purple-500/10" },
    { name: "Bills", forecasted: format(890), trend: "Fixed", isUp: false, icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10" },
    { name: "Travel", forecasted: format(350), trend: "+12%", isUp: true, icon: Plane, color: "text-amber-500", bg: "bg-amber-500/10" },
    { name: "Entertainment", forecasted: format(180), trend: "-3%", isUp: false, icon: Tv, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  ]

  const timelineEvents = [
    { date: "Jul 28, 2026", title: "Quarterly Insurance Premium", amount: format(450), category: "Bills & Insurance", risk: "Scheduled" },
    { date: "Aug 02, 2026", title: "Annual Cloud Storage Renewal", amount: format(99), category: "Subscriptions", risk: "Upcoming" },
    { date: "Aug 15, 2026", title: "Estimated Weekend Travel Expense", amount: format(320), category: "Travel", risk: "Projected" },
  ]

  const riskAlerts = [
    {
      title: "Grocery Budget Overrun Risk",
      description: "Based on current purchasing rate, Groceries budget is projected to breach by +14% around Jul 27th.",
      severity: "High Risk",
      bg: "bg-destructive/10 border-destructive/30 text-destructive"
    },
    {
      title: `Low Cash Cushion on Aug 5`,
      description: `Simulated bill overlaps on Aug 5 may lower checking balance below ${format(1000)} threshold.`,
      severity: "Medium Risk",
      bg: "bg-amber-500/10 border-amber-500/30 text-amber-600"
    }
  ]

  const recommendationItems = [
    {
      title: "Shift Subscriptions Billing Cycle",
      description: "Move 3 renewal dates to post-salary payout (10th of month) to smooth cashflow volatility.",
      action: "Reschedule Bills"
    },
    {
      title: "Lock Emergency Reserve Transfer",
      description: `Transfer ${format(400)} into yield reserve before predicted travel expenses occur.`,
      action: "Lock Reserve"
    }
  ]

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-8">
      {/* Header */}
      <motion.div variants={item} className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-bold px-2.5 py-0.5 rounded-full text-xs">
            <Sparkles className="h-3 w-3 mr-1" /> Machine Learning Projection
          </Badge>
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">AI Spending Forecast</h2>
        <p className="text-muted-foreground text-sm font-medium">Predictive machine learning models forecasting your future cash flow and expense trends.</p>
      </motion.div>

      {/* Summary KPI Cards */}
      <motion.div variants={item} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Predicted Expenses</CardTitle>
            <div className="p-2 bg-primary/10 rounded-full group-hover:bg-primary/20 transition-colors">
              <DollarSign className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">{format(2950)}</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <ArrowDownRight className="h-3 w-3 mr-1" />
                -6.8%
              </span>
              <span className="text-xs text-muted-foreground ml-2 font-medium">lower than last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Predicted Savings</CardTitle>
            <div className="p-2 bg-emerald-500/10 rounded-full group-hover:bg-emerald-500/20 transition-colors">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">{format(840)}</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                +12.4%
              </span>
              <span className="text-xs text-muted-foreground ml-2 font-medium">projected growth</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Forecast Confidence</CardTitle>
            <div className="p-2 bg-purple-500/10 rounded-full group-hover:bg-purple-500/20 transition-colors">
              <CheckCircle2 className="h-4 w-4 text-purple-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">94%</div>
            <p className="text-xs text-muted-foreground mt-3 font-medium">High model confidence</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Safe Discretionary</CardTitle>
            <div className="p-2 bg-blue-500/10 rounded-full group-hover:bg-blue-500/20 transition-colors">
              <Calendar className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">{format(1200)}</div>
            <p className="text-xs text-muted-foreground mt-3 font-medium">Available for August</p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Forecast Chart */}
      <motion.div variants={item}>
        <Card className="shadow-sm border-border/60 rounded-2xl bg-card">
          <CardHeader>
            <CardTitle className="text-lg">6-Month Spending Trajectory</CardTitle>
            <CardDescription>Historical actual spending vs. AI projected monthly expenses.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={FORECAST_CHART_DATA} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${currencyInfo.symbol}${val}`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "12px" }}
                    formatter={(val: any) => [val ? format(Number(val)) : "N/A", ""]}
                  />
                  <Area type="monotone" dataKey="actual" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#actualGrad)" name="Actual Spend" />
                  <Area type="monotone" dataKey="forecast" stroke="#a855f7" strokeWidth={3} strokeDasharray="5 5" fillOpacity={1} fill="url(#forecastGrad)" name="Projected Spend" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Category Breakdown Forecast Cards */}
      <motion.div variants={item} className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight text-foreground">Next Month Category Projections</h3>
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
          {categoryForecastCards.map((cat, i) => (
            <Card key={i} className="hover:shadow-md transition-all duration-300 border-border/60 rounded-2xl bg-card">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`p-2 rounded-xl ${cat.bg}`}>
                    <cat.icon className={`h-4 w-4 ${cat.color}`} />
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    cat.isUp ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'
                  }`}>
                    {cat.trend}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-muted-foreground">{cat.name}</p>
                  <p className="text-xl font-extrabold text-foreground mt-0.5">{cat.forecasted}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.div>

      {/* Upcoming Bills & Risk Alerts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Timeline Events */}
        <motion.div variants={item} className="space-y-4">
          <h3 className="text-xl font-bold tracking-tight text-foreground">Predicted Major Cash Outflows</h3>
          <Card className="border-border/60 rounded-2xl bg-card shadow-sm">
            <CardContent className="p-4 divide-y divide-border/40">
              {timelineEvents.map((evt, i) => (
                <div key={i} className="py-3.5 flex items-center justify-between first:pt-0 last:pb-0">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-foreground">{evt.title}</p>
                    <p className="text-xs text-muted-foreground font-medium">{evt.date} • {evt.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-foreground">{evt.amount}</p>
                    <Badge variant="secondary" className="text-[10px] font-bold mt-1">{evt.risk}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Risk Alerts & Recommendations */}
        <motion.div variants={item} className="space-y-4">
          <h3 className="text-xl font-bold tracking-tight text-foreground">AI Proactive Cashflow Safeguards</h3>
          <div className="space-y-3">
            {riskAlerts.map((risk, i) => (
              <Card key={i} className={`border rounded-2xl p-4 ${risk.bg}`}>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <p className="text-sm font-extrabold">{risk.title}</p>
                    </div>
                    <p className="text-xs font-semibold opacity-90">{risk.description}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-bold shrink-0">{risk.severity}</Badge>
                </div>
              </Card>
            ))}

            {recommendationItems.map((rec, i) => (
              <Card key={i} className="border border-border/60 rounded-2xl p-4 bg-card flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-foreground">{rec.title}</p>
                  <p className="text-xs text-muted-foreground font-medium">{rec.description}</p>
                </div>
                <Button variant="outline" size="sm" className="rounded-xl text-xs font-bold gap-1 shrink-0 ml-3">
                  {rec.action} <ArrowRight className="h-3 w-3" />
                </Button>
              </Card>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}

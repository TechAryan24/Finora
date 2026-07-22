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

const CATEGORY_FORECAST_CARDS = [
  { name: "Food", forecasted: "$620", trend: "+4%", isUp: true, icon: ShoppingBag, color: "text-pink-500", bg: "bg-pink-500/10" },
  { name: "Shopping", forecasted: "$410", trend: "-8%", isUp: false, icon: Sparkles, color: "text-purple-500", bg: "bg-purple-500/10" },
  { name: "Bills", forecasted: "$890", trend: "Fixed", isUp: false, icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10" },
  { name: "Travel", forecasted: "$350", trend: "+12%", isUp: true, icon: Plane, color: "text-amber-500", bg: "bg-amber-500/10" },
  { name: "Entertainment", forecasted: "$180", trend: "-3%", isUp: false, icon: Tv, color: "text-emerald-500", bg: "bg-emerald-500/10" },
]

const TIMELINE_EVENTS = [
  { date: "Jul 28, 2026", title: "Quarterly Insurance Premium", amount: "$450.00", category: "Bills & Insurance", risk: "Scheduled" },
  { date: "Aug 02, 2026", title: "Annual Cloud Storage Renewal", amount: "$99.00", category: "Subscriptions", risk: "Upcoming" },
  { date: "Aug 15, 2026", title: "Estimated Weekend Travel Expense", amount: "$320.00", category: "Travel", risk: "Projected" },
]

const RISK_ALERTS = [
  {
    title: "Grocery Budget Overrun Risk",
    description: "Based on current purchasing rate, Groceries budget is projected to breach by +14% around Jul 27th.",
    severity: "High Risk",
    bg: "bg-destructive/10 border-destructive/30 text-destructive"
  },
  {
    title: "Low Cash Cushion on Aug 5",
    description: "Simulated bill overlaps on Aug 5 may lower checking balance below $1,000 threshold.",
    severity: "Medium Risk",
    bg: "bg-amber-500/10 border-amber-500/30 text-amber-600"
  }
]

const RECOMMENDATION_ITEMS = [
  {
    title: "Shift Subscriptions Billing Cycle",
    description: "Move 3 renewal dates to post-salary payout (10th of month) to smooth cashflow volatility.",
    action: "Reschedule Bills"
  },
  {
    title: "Lock Emergency Reserve Transfer",
    description: "Transfer $400 into yield reserve before predicted travel expenses occur.",
    action: "Lock Reserve"
  }
]

export default function SpendingForecast() {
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
            <div className="text-3xl font-bold tracking-tight text-foreground">$2,950.00</div>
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
            <div className="text-3xl font-bold tracking-tight text-foreground">$840.00</div>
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
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Estimated End-of-Month Balance</CardTitle>
            <div className="p-2 bg-blue-500/10 rounded-full group-hover:bg-blue-500/20 transition-colors">
              <DollarSign className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">$14,280.00</div>
            <p className="text-xs text-muted-foreground mt-3 font-medium">Safe liquidity margin</p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Forecast Recharts Area Chart */}
      <motion.div variants={item}>
        <Card className="shadow-sm border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-bold">Historical vs Projected Spending Trend</CardTitle>
              <CardDescription className="text-xs">Actual expenditure (solid) vs 90-day predictive trajectory (dashed/forecast).</CardDescription>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-primary inline-block" />
                <span>Actual</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-emerald-500 inline-block" />
                <span>Forecast</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4 pl-0">
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={FORECAST_CHART_DATA} margin={{ top: 20, right: 30, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "12px", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                    itemStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                  />
                  <Area type="monotone" dataKey="actual" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorActual)" />
                  <Area type="monotone" dataKey="forecast" stroke="#10b981" strokeWidth={3} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorForecast)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Category Forecast Cards (styled like Account cards) */}
      <motion.div variants={item} className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight text-foreground">Category Forecast Breakdown</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {CATEGORY_FORECAST_CARDS.map((cat, idx) => {
            const IconComponent = cat.icon
            return (
              <Card key={idx} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/60 rounded-2xl bg-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{cat.name}</CardTitle>
                  <div className={`p-2 rounded-full ${cat.bg}`}>
                    <IconComponent className={`h-4 w-4 ${cat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tracking-tight text-foreground">{cat.forecasted}</div>
                  <div className="flex items-center mt-2">
                    <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${
                      cat.isUp ? 'text-rose-600 bg-rose-500/10' : 'text-emerald-600 bg-emerald-500/10'
                    }`}>
                      {cat.trend}
                    </span>
                    <span className="text-[11px] text-muted-foreground ml-2 font-medium">next month</span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </motion.div>

      {/* Forecast Timeline & Risk Alerts Grid */}
      <motion.div variants={item} className="grid gap-6 lg:grid-cols-12">
        {/* Forecast Timeline Section */}
        <Card className="lg:col-span-7 shadow-sm border-border/60 rounded-2xl bg-card">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" /> Forecast Timeline
            </CardTitle>
            <CardDescription className="text-xs">Upcoming predicted major expense events and bills.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {TIMELINE_EVENTS.map((evt, idx) => (
              <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl border border-border/40 bg-muted/20 hover:bg-muted/40 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-primary">{evt.date}</span>
                    <Badge variant="outline" className="text-[10px] font-bold px-2 py-0.2 rounded-full">
                      {evt.risk}
                    </Badge>
                  </div>
                  <p className="text-sm font-bold text-foreground">{evt.title}</p>
                  <p className="text-xs font-medium text-muted-foreground">{evt.category}</p>
                </div>
                <span className="text-base font-extrabold text-foreground">{evt.amount}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Risk Alerts Section */}
        <Card className="lg:col-span-5 shadow-sm border-border/60 rounded-2xl bg-card">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" /> Risk Alert Section
            </CardTitle>
            <CardDescription className="text-xs">Potential cashflow friction points identified by AI.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {RISK_ALERTS.map((alert, idx) => (
              <div key={idx} className={`p-4 rounded-xl border space-y-2 ${alert.bg}`}>
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold">{alert.title}</h4>
                  <Badge className="text-[10px] font-extrabold uppercase px-2 py-0.5">
                    {alert.severity}
                  </Badge>
                </div>
                <p className="text-xs font-medium leading-relaxed">
                  {alert.description}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      {/* AI Recommendation Cards */}
      <motion.div variants={item} className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight text-foreground">Forecast Action Recommendations</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {RECOMMENDATION_ITEMS.map((rec, idx) => (
            <Card key={idx} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/60 rounded-2xl bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-bold text-foreground">{rec.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <CardDescription className="text-xs text-muted-foreground font-medium leading-relaxed">
                  {rec.description}
                </CardDescription>
                <Button variant="outline" className="w-full justify-between h-9 rounded-xl text-xs font-bold hover:bg-primary hover:text-primary-foreground transition-colors group">
                  <span>{rec.action}</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}

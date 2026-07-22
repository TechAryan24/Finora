import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  BarChart2, 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Calendar, 
  Clock, 
  Store, 
  Zap, 
  ArrowRight, 
  Sparkles, 
  PieChart, 
  ArrowUpRight, 
  ArrowDownRight,
  Sliders,
  ShieldAlert
} from "lucide-react"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts"
import { motion } from "framer-motion"

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } }
}

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
}

const WEEKDAY_SPENDING_DATA = [
  { day: "Mon", amount: 280, isPeak: false },
  { day: "Tue", amount: 340, isPeak: false },
  { day: "Wed", amount: 310, isPeak: false },
  { day: "Thu", amount: 420, isPeak: false },
  { day: "Fri", amount: 690, isPeak: false },
  { day: "Sat", amount: 890, isPeak: true },
  { day: "Sun", amount: 740, isPeak: true },
]

const AI_INSIGHT_ITEMS = [
  {
    title: "Weekend Spending Spike",
    description: "Your spending on Saturdays & Sundays is 34% higher than weekdays, predominantly driven by restaurant dining and entertainment.",
    icon: Calendar,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    badge: "Pattern Detected"
  },
  {
    title: "Top Merchant Dominance",
    description: "Swiggy & Amazon account for 28% of all transaction frequency this month. Consolidating orders could save delivery overheads.",
    icon: Store,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    badge: "High Frequency"
  },
  {
    title: "Daily Evening Peak",
    description: "Peak spending hours occur between 7:00 PM and 10:00 PM. 62% of impulse purchases occur during evening hours.",
    icon: Clock,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    badge: "Behavioral"
  },
  {
    title: "Fastest Growing Category",
    description: "Digital Subscriptions grew by +22% compared to last month. You have 3 underutilized streaming services.",
    icon: TrendingUp,
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    badge: "+22% Growth"
  }
]

const CATEGORY_CARDS = [
  { name: "Food & Dining", spent: 1250, budget: 1500, icon: ShoppingBag, percent: 83, color: "bg-pink-500" },
  { name: "Groceries", spent: 840, budget: 1000, icon: PieChart, percent: 84, color: "bg-orange-500" },
  { name: "Entertainment", spent: 480, budget: 600, icon: Zap, percent: 80, color: "bg-purple-500" },
  { name: "Utilities & Bills", spent: 650, budget: 700, icon: DollarSign, percent: 92, color: "bg-emerald-500" },
]

const AI_RECOMMENDATION_ITEMS = [
  {
    title: "Cap Weekend Dining Budget",
    description: "Setting a weekend limit of $150 could net you an estimated $280 in additional monthly savings without impacting essential lifestyle.",
    icon: Sliders,
    action: "Set Weekend Budget"
  },
  {
    title: "Audit Active Subscriptions",
    description: "Cancel 2 recurring subscriptions identified as inactive for over 45 days to save $42 per month automatically.",
    icon: ShieldAlert,
    action: "Review Subscriptions"
  },
  {
    title: "Automate Mid-Month Savings Transfer",
    description: "Schedule auto-deposits right after salary credit to prevent post-payday spending velocity spikes.",
    icon: Sparkles,
    action: "Enable Auto-Transfer"
  }
]

export default function PatternAnalyzer() {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-8">
      {/* Top Header */}
      <motion.div variants={item} className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-bold px-2.5 py-0.5 rounded-full text-xs">
            <Sparkles className="h-3 w-3 mr-1" /> Behavioral Analytics Engine
          </Badge>
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">AI Spending Pattern Analyzer</h2>
        <p className="text-muted-foreground text-sm font-medium">Deep AI analysis of your recurring expenses, peak spending times, and category behaviors.</p>
      </motion.div>

      {/* Summary KPI Cards */}
      <motion.div variants={item} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Spending</CardTitle>
            <div className="p-2 bg-primary/10 rounded-full group-hover:bg-primary/20 transition-colors">
              <DollarSign className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">$3,670.00</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <ArrowDownRight className="h-3 w-3 mr-1" />
                -4.2%
              </span>
              <span className="text-xs text-muted-foreground ml-2 font-medium">vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Monthly Savings</CardTitle>
            <div className="p-2 bg-emerald-500/10 rounded-full group-hover:bg-emerald-500/20 transition-colors">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">$650.00</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                +18.2%
              </span>
              <span className="text-xs text-muted-foreground ml-2 font-medium">savings rate</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Largest Category</CardTitle>
            <div className="p-2 bg-pink-500/10 rounded-full group-hover:bg-pink-500/20 transition-colors">
              <ShoppingBag className="h-4 w-4 text-pink-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">Food & Dining</div>
            <p className="text-xs text-muted-foreground mt-3 font-medium">34% of overall budget spent</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Spending Trend</CardTitle>
            <div className="p-2 bg-amber-500/10 rounded-full group-hover:bg-amber-500/20 transition-colors">
              <BarChart2 className="h-4 w-4 text-amber-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">Weekend Spike</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full">
                +34% Sat-Sun
              </span>
              <span className="text-xs text-muted-foreground ml-2 font-medium">vs weekdays</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Large Analytics Card using Recharts */}
      <motion.div variants={item}>
        <Card className="shadow-sm border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-bold">Weekly Velocity & Day-of-Week Pattern</CardTitle>
              <CardDescription className="text-xs">Average expenditure broken down by day of the week.</CardDescription>
            </div>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-semibold text-xs">
              Peak: Sat ($890)
            </Badge>
          </CardHeader>
          <CardContent className="pt-4 pl-0">
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={WEEKDAY_SPENDING_DATA} margin={{ top: 20, right: 30, left: 10, bottom: 0 }}>
                  <XAxis dataKey="day" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                  <Tooltip
                    cursor={{ fill: "hsl(var(--muted))", opacity: 0.4 }}
                    contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "12px", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                    itemStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                  />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={50}>
                    {WEEKDAY_SPENDING_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.isPeak ? "hsl(var(--primary))" : "hsl(var(--primary) / 0.45)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* AI Insight Cards (styled like Overview cards) */}
      <motion.div variants={item} className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight text-foreground">Pattern Insights</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {AI_INSIGHT_ITEMS.map((insight, idx) => {
            const IconComp = insight.icon
            return (
              <Card key={idx} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/60 rounded-2xl bg-card flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className={`p-2 rounded-full ${insight.bg}`}>
                      <IconComp className={`h-4 w-4 ${insight.color}`} />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-bold px-2 py-0.5 rounded-full border-border/60">
                      {insight.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-base font-bold pt-3">{insight.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 text-xs font-medium text-muted-foreground leading-relaxed">
                  {insight.description}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </motion.div>

      {/* Category Cards (styled like Account cards) */}
      <motion.div variants={item} className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight text-foreground">Category Breakdown & Limits</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_CARDS.map((cat, idx) => {
            const CatIcon = cat.icon
            return (
              <Card key={idx} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/60 rounded-2xl bg-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                  <CardTitle className="text-sm font-bold text-foreground">{cat.name}</CardTitle>
                  <div className="p-2 bg-muted rounded-full">
                    <CatIcon className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-baseline">
                    <span className="text-2xl font-bold text-foreground">${cat.spent}</span>
                    <span className="text-xs text-muted-foreground font-semibold">of ${cat.budget}</span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                    <div className={`h-full ${cat.color} rounded-full`} style={{ width: `${cat.percent}%` }} />
                  </div>
                  <div className="flex justify-between text-[11px] font-semibold text-muted-foreground pt-1">
                    <span>{cat.percent}% utilized</span>
                    <span>${cat.budget - cat.spent} remaining</span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </motion.div>

      {/* AI Recommendation Cards */}
      <motion.div variants={item} className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight text-foreground">AI Optimization Recommendations</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {AI_RECOMMENDATION_ITEMS.map((rec, idx) => {
            const RecIcon = rec.icon
            return (
              <Card key={idx} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/60 rounded-2xl bg-card flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-full">
                      <RecIcon className="h-4 w-4 text-primary" />
                    </div>
                    <CardTitle className="text-sm font-bold leading-snug text-foreground">{rec.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 flex-1 flex flex-col justify-between pt-0">
                  <CardDescription className="text-xs text-muted-foreground font-medium leading-relaxed">
                    {rec.description}
                  </CardDescription>
                  <Button variant="outline" className="w-full justify-between h-9 rounded-xl text-xs font-bold hover:bg-primary hover:text-primary-foreground transition-colors group">
                    <span>{rec.action}</span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </motion.div>
    </motion.div>
  )
}

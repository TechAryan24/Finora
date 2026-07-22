import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  PiggyBank, 
  PieChart, 
  Wallet, 
  ShieldAlert, 
  Scale, 
  HeartPulse,
  Award
} from "lucide-react"
import { motion } from "framer-motion"

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } }
}

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
}

const SCORE_FACTORS = [
  { name: "Savings Rate", score: 88, max: 100, status: "Excellent", icon: PiggyBank, color: "text-emerald-500", bg: "bg-emerald-500/10", barColor: "bg-emerald-500" },
  { name: "Budget Discipline", score: 82, max: 100, status: "Good", icon: PieChart, color: "text-blue-500", bg: "bg-blue-500/10", barColor: "bg-blue-500" },
  { name: "Emergency Fund", score: 90, max: 100, status: "Robust (6 mos)", icon: Wallet, color: "text-purple-500", bg: "bg-purple-500/10", barColor: "bg-purple-500" },
  { name: "Debt Ratio", score: 95, max: 100, status: "Low Risk (12%)", icon: Scale, color: "text-amber-500", bg: "bg-amber-500/10", barColor: "bg-amber-500" },
  { name: "Income Stability", score: 78, max: 100, status: "Stable", icon: HeartPulse, color: "text-pink-500", bg: "bg-pink-500/10", barColor: "bg-pink-500" },
]

const STRENGTHS = [
  "Robust 6-month emergency reserve buffer fully funded in high-yield account.",
  "Low debt-to-income ratio at 12%, well below the safe 36% benchmark.",
  "Consistent monthly savings deposits maintained over the past 8 consecutive months.",
  "No high-interest credit card revolving debt balances carried over."
]

const WEAKNESSES = [
  "Weekend dining out expenses account for 34% of discretionary cashflow.",
  "Under-diversified investment allocation in low-yield traditional savings.",
  "Overlapped subscription renewals on 1st of the month creating short-term cash liquidity dips."
]

const RECOMMENDATIONS = [
  {
    title: "Shift Low-Yield Savings into Index Growth",
    description: "Reallocate $5,000 from standard checking into automated index ETF funds to gain estimated +7.2% annual yield.",
    action: "Explore Investment Plans"
  },
  {
    title: "Automate Weekly Savings Sweep",
    description: "Enable micro-savings auto-sweep of $50 every Friday to boost savings score to 92/100.",
    action: "Enable Savings Sweep"
  },
  {
    title: "Consolidate Digital Subscriptions",
    description: "Opt for annual subscription plans to unlock 18% partner discount rates.",
    action: "Manage Subscriptions"
  }
]

export default function HealthScore() {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-8">
      {/* Header */}
      <motion.div variants={item} className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-bold px-2.5 py-0.5 rounded-full text-xs">
            <Sparkles className="h-3 w-3 mr-1" /> Real-time Financial Diagnostic
          </Badge>
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">AI Financial Health Score</h2>
        <p className="text-muted-foreground text-sm font-medium">Comprehensive evaluation of your financial stability, savings rate, and risk exposure.</p>
      </motion.div>

      {/* Large Centered Score Card */}
      <motion.div variants={item}>
        <Card className="shadow-sm border-border/60 rounded-2xl bg-card overflow-hidden text-center relative">
          <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
            <Award className="w-64 h-64 text-primary" />
          </div>

          <CardHeader className="pt-8 pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Overall Financial Health Rating</CardTitle>
          </CardHeader>
          <CardContent className="py-6 space-y-4">
            {/* Centered Score Badge Display */}
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-48 h-48 transform -rotate-90">
                <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-muted/30" />
                <circle 
                  cx="96" 
                  cy="96" 
                  r="80" 
                  stroke="currentColor" 
                  strokeWidth="12" 
                  fill="transparent" 
                  strokeDasharray={502} 
                  strokeDashoffset={502 - (502 * 86) / 100} 
                  strokeLinecap="round" 
                  className="text-primary transition-all duration-1000" 
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-5xl font-extrabold tracking-tight text-foreground">86</span>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mt-1">/ 100</span>
              </div>
            </div>

            <div className="space-y-1 max-w-md mx-auto">
              <Badge className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 font-bold px-3 py-1 rounded-full text-xs">
                <Award className="h-3.5 w-3.5 mr-1" /> Grade A — Excellent Financial Health
              </Badge>
              <p className="text-xs font-medium text-muted-foreground pt-2">
                Your financial profile ranks in the top <span className="font-bold text-foreground">8th percentile</span> among users with similar income brackets.
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Score Factors as Dashboard Cards */}
      <motion.div variants={item} className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight text-foreground">Score Factor Breakdown</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {SCORE_FACTORS.map((factor, idx) => {
            const FactorIcon = factor.icon
            return (
              <Card key={idx} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/60 rounded-2xl bg-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{factor.name}</CardTitle>
                  <div className={`p-2 rounded-full ${factor.bg}`}>
                    <FactorIcon className={`h-4 w-4 ${factor.color}`} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-baseline">
                    <span className="text-2xl font-bold text-foreground">{factor.score}</span>
                    <span className="text-xs text-muted-foreground font-semibold">/ {factor.max}</span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                    <div className={`h-full ${factor.barColor} rounded-full`} style={{ width: `${factor.score}%` }} />
                  </div>
                  <p className="text-[11px] font-bold text-emerald-600 truncate">{factor.status}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </motion.div>

      {/* Strengths & Weaknesses Grid */}
      <motion.div variants={item} className="grid gap-6 lg:grid-cols-2">
        {/* Strengths Card */}
        <Card className="shadow-sm border-border/60 rounded-2xl bg-card border-emerald-500/30">
          <CardHeader className="bg-emerald-500/5 pb-3">
            <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" /> Key Financial Strengths
            </CardTitle>
            <CardDescription className="text-xs">Habits and metrics boosting your score.</CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            {STRENGTHS.map((str, idx) => (
              <div key={idx} className="flex items-start gap-3 p-2.5 rounded-xl bg-muted/20 border border-border/40 text-xs font-medium text-foreground">
                <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{str}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Weaknesses Card */}
        <Card className="shadow-sm border-border/60 rounded-2xl bg-card border-amber-500/30">
          <CardHeader className="bg-amber-500/5 pb-3">
            <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" /> Areas for Improvement
            </CardTitle>
            <CardDescription className="text-xs">Vulnerabilities lowering your overall score potential.</CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            {WEAKNESSES.map((weak, idx) => (
              <div key={idx} className="flex items-start gap-3 p-2.5 rounded-xl bg-muted/20 border border-border/40 text-xs font-medium text-foreground">
                <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{weak}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      {/* Health Score Recommendations */}
      <motion.div variants={item} className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight text-foreground">Action Plan Recommendations</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {RECOMMENDATIONS.map((rec, idx) => (
            <Card key={idx} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/60 rounded-2xl bg-card flex flex-col justify-between">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm font-bold text-foreground">{rec.title}</CardTitle>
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
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}

import { useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  ArrowRight, 
  Bot, 
  Shield, 
  TrendingUp, 
  Sparkles, 
  Eye, 
  ArrowUpRight, 
  ArrowDownLeft,
  Wallet, 
  Mic, 
  BarChart2, 
  Activity, 
  Check, 
  ChevronDown,
  Play,
  Lock,
  Zap,
  Cpu,
  Gift,
  Star,
  LayoutDashboard,
} from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { motion } from "framer-motion"
import { PageTransition } from "@/components/layout/PageTransition"
import { useAuth } from "@/hooks/useAuth"

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
}

const PRICING_PLANS = [
  {
    name: "Starter",
    priceMonthly: "$0",
    priceYearly: "$0",
    period: "forever free",
    description: "Essential tools for personal expense tracking and monthly overview.",
    features: [
      "Manual expense tracking",
      "Up to 2 connected accounts",
      "Basic spending reports",
      "Standard dashboard access"
    ],
    cta: "Get Started Free",
    popular: false,
    buttonVariant: "outline" as const
  },
  {
    name: "Pro AI",
    priceMonthly: "$12",
    priceYearly: "$10",
    period: "per month",
    description: "Full suite of AI financial tools for smart cashflow optimization.",
    features: [
      "All 5 AI Suite Tools (Voice, Forecast, Copilot, Pattern, Health)",
      "Unlimited bank & account sync",
      "Real-time risk alerts & recommendations",
      "Automated voice transaction logging",
      "Priority customer support"
    ],
    cta: "Start 14-Day Free Trial",
    popular: true,
    buttonVariant: "default" as const
  },
  {
    name: "Enterprise",
    priceMonthly: "$29",
    priceYearly: "$23",
    period: "per month",
    description: "Advanced analytics for multi-account wealth & business management.",
    features: [
      "Everything in Pro AI",
      "Custom AI model fine-tuning",
      "Multi-user team collaboration",
      "Tax export & CSV compliance APIs",
      "Dedicated financial manager"
    ],
    cta: "Contact Sales",
    popular: false,
    buttonVariant: "outline" as const
  }
]

export default function Home() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly")
  const { isAuthenticated, user, dbUser } = useAuth()

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <PageTransition className="flex flex-col min-h-screen bg-[#F8F9FE] dark:bg-background relative selection:bg-primary/20 overflow-x-hidden font-sans text-slate-900 dark:text-foreground">
      
      {/* Background Soft Ambient Purple Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-gradient-to-b from-purple-400/10 via-indigo-500/5 to-transparent blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-[400px] right-[-100px] w-[500px] h-[500px] bg-purple-500/10 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-[200px] left-[-100px] w-[400px] h-[400px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none -z-10" />

      {/* Floating Sparkle Plus Icons (+) matching the image */}
      <span className="absolute top-28 left-[12%] text-purple-400 font-bold text-xl pointer-events-none opacity-60">✦</span>
      <span className="absolute top-20 right-[10%] text-purple-400 font-bold text-lg pointer-events-none opacity-50">✦</span>
      <span className="absolute top-[420px] right-[28%] text-purple-400 font-bold text-base pointer-events-none opacity-70">+</span>
      <span className="absolute top-[380px] left-[20%] text-rose-300 font-bold text-xl pointer-events-none opacity-40">●</span>

      {/* Top Header Navigation */}
      <header className="px-6 lg:px-16 h-20 flex items-center justify-between sticky top-0 z-50 bg-white/80 dark:bg-background/80 backdrop-blur-md border-b border-slate-200/60 dark:border-border/40 transition-all">
        <Link className="flex items-center gap-3 group" to={isAuthenticated ? "/dashboard" : "/"}>
          <div className="bg-[#635BFF] p-2.5 rounded-xl transition-transform group-hover:scale-105 shadow-md shadow-[#635BFF]/25 flex items-center justify-center">
            <Wallet className="h-5 w-5 text-white" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-slate-900 dark:text-foreground">AI Finance</span>
        </Link>

        {/* Center Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-sm font-bold text-[#635BFF] transition-colors relative py-1 cursor-pointer"
          >
            Home
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-[#635BFF] rounded-full" />
          </button>

          <button 
            onClick={() => scrollToSection("features")}
            className="text-sm font-semibold text-slate-600 dark:text-muted-foreground hover:text-slate-900 dark:hover:text-foreground transition-colors cursor-pointer"
          >
            Features
          </button>
          <button 
            onClick={() => scrollToSection("pricing")}
            className="text-sm font-semibold text-slate-600 dark:text-muted-foreground hover:text-slate-900 dark:hover:text-foreground transition-colors cursor-pointer"
          >
            Pricing
          </button>
          <div className="relative group flex items-center gap-1 cursor-pointer text-sm font-semibold text-slate-600 dark:text-muted-foreground hover:text-slate-900 dark:hover:text-foreground transition-colors">
            <span>Resources</span>
            <ChevronDown className="h-4 w-4" />
          </div>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          <ThemeToggle />
          
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link to="/dashboard">
                <Button className="shadow-lg shadow-[#635BFF]/30 hover:shadow-[#635BFF]/40 transition-all rounded-xl px-5 font-bold bg-[#635BFF] hover:bg-[#5249E0] text-white flex items-center gap-2 text-xs sm:text-sm">
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </Button>
              </Link>
              
              {/* Active Profile Avatar Icon */}
              <Link to="/dashboard" title={`Logged in as ${dbUser?.name || user?.email}`}>
                <div className="flex items-center gap-2.5 p-1.5 pr-3 rounded-xl bg-slate-100 dark:bg-muted border border-slate-200 dark:border-border hover:bg-purple-50 dark:hover:bg-purple-500/10 transition-all group">
                  <div className="w-8 h-8 rounded-lg bg-[#635BFF] text-white flex items-center justify-center font-extrabold text-sm shadow-sm group-hover:scale-105 transition-transform">
                    {(dbUser?.name || user?.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden lg:flex flex-col text-left leading-tight">
                    <span className="text-xs font-bold text-slate-900 dark:text-foreground truncate max-w-[110px]">
                      {dbUser?.name || user?.email?.split('@')[0]}
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold text-slate-700 dark:text-muted-foreground hover:text-slate-900 dark:hover:text-foreground px-4 py-2 rounded-xl border border-slate-200 dark:border-border hidden sm:block">
                Log In
              </Link>
              <Link to="/register">
                <Button className="shadow-lg shadow-[#635BFF]/30 hover:shadow-[#635BFF]/40 transition-all rounded-xl px-6 font-bold bg-[#635BFF] hover:bg-[#5249E0] text-white">
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-1 relative z-10">
        {/* HERO SECTION */}
        <section id="home" className="pt-10 pb-16 md:pt-14 md:pb-24 px-4 lg:px-12">
          <div className="max-w-7xl mx-auto">
            
            {/* 3-Column Layout: Left Card | Center Hero | Right Stacked Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
              
              {/* Left Card: Your Balance */}
              <motion.div 
                initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                className="lg:col-span-3 flex justify-center lg:justify-start order-2 lg:order-1"
              >
                <div className="bg-white dark:bg-card rounded-3xl p-6 shadow-[0_20px_50px_rgba(99,91,255,0.12)] border border-purple-100/80 dark:border-border/80 w-[270px] flex flex-col gap-2 transform -rotate-1 hover:rotate-0 transition-transform duration-300">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-slate-400">Your Balance</span>
                    <div className="p-1.5 bg-purple-50 dark:bg-purple-500/10 rounded-full text-[#635BFF]"><Eye className="h-4 w-4" /></div>
                  </div>
                  <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">$17,082.25</p>
                  <div className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-full w-max">
                    <ArrowUpRight className="h-3.5 w-3.5 mr-1 stroke-[3]" />
                    20.1% <span className="text-slate-400 font-normal ml-1">from last month</span>
                  </div>
                  {/* Smooth spline sparkline with gradient fill underneath */}
                  <div className="w-full h-16 mt-2 relative">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 200 50" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#635BFF" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="#635BFF" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path d="M 0 40 Q 40 25, 80 30 T 140 18 T 200 8 L 200 50 L 0 50 Z" fill="url(#balanceGrad)" />
                      <path d="M 0 40 Q 40 25, 80 30 T 140 18 T 200 8" fill="none" stroke="#635BFF" strokeWidth="3.5" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
              </motion.div>

              {/* Center Column: Badge, Title, Subtitle, Buttons, Avatars */}
              <motion.div 
                variants={container} initial="hidden" animate="show" 
                className="lg:col-span-6 flex flex-col items-center text-center space-y-6 order-1 lg:order-2"
              >
                {/* Top Pill Badge */}
                <motion.div variants={item} className="inline-flex items-center gap-2 rounded-full border border-[#D8D2FF] bg-[#F0EEFF] dark:bg-primary/10 px-4 py-1 shadow-sm">
                  <Sparkles className="h-3.5 w-3.5 text-[#635BFF]" />
                  <span className="text-[11px] font-extrabold text-[#635BFF] tracking-wider uppercase">POWERED BY ADVANCED ARTIFICIAL INTELLIGENCE</span>
                </motion.div>

                {/* Main Heading */}
                <motion.div variants={item} className="space-y-4">
                  <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-foreground leading-[1.15]">
                    The Ultimate Finance App <br />
                    for <span className="text-[#635BFF]">Modern Life</span>
                  </h1>
                  <p className="mx-auto max-w-lg text-slate-500 dark:text-muted-foreground text-base sm:text-lg font-medium leading-relaxed">
                    Automate budgeting, track expenses naturally with voice AI, and receive real-time financial intelligence.
                  </p>
                </motion.div>

                {/* Hero CTA Buttons */}
                <motion.div variants={item} className="flex flex-col sm:flex-row gap-4 pt-2 items-center">
                  <Link to={isAuthenticated ? "/dashboard" : "/register"}>
                    <Button size="lg" className="h-13 px-8 shadow-xl shadow-[#635BFF]/35 hover:shadow-[#635BFF]/45 transition-all text-base rounded-2xl font-bold bg-[#635BFF] hover:bg-[#5249E0] text-white flex items-center gap-2">
                      {isAuthenticated ? "Go to Dashboard" : "Start Free Trial"} <ArrowRight className="h-5 w-5 ml-1" />
                    </Button>
                  </Link>
                  <Link to={isAuthenticated ? "/dashboard" : "/login"}>
                    <Button variant="outline" size="lg" className="h-13 px-7 text-base rounded-2xl font-bold border-slate-200 dark:border-border bg-white dark:bg-card shadow-sm hover:bg-slate-50 dark:hover:bg-muted text-slate-800 dark:text-foreground flex items-center gap-2.5">
                      {isAuthenticated ? "Open Dashboard" : "View Demo"} <div className="p-1 rounded-full border border-slate-300 dark:border-border flex items-center justify-center"><Play className="h-3 w-3 fill-slate-700 dark:fill-foreground ml-0.5" /></div>
                    </Button>
                  </Link>
                </motion.div>

                {/* Social Proof Avatars */}
                <motion.div variants={item} className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                  <div className="flex -space-x-2.5 overflow-hidden">
                    <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-background object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80" alt="User 1" />
                    <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-background object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" alt="User 2" />
                    <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-background object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80" alt="User 3" />
                    <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-background object-cover" src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80" alt="User 4" />
                  </div>
                  <div className="flex flex-col items-center sm:items-start text-xs font-semibold">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                    </div>
                    <span className="text-slate-500 dark:text-muted-foreground mt-0.5 text-[11px]">Loved by <strong>60K+</strong> users</span>
                  </div>
                </motion.div>

              </motion.div>

              {/* Right Stacked Cards: Income & Expenses */}
              <motion.div 
                initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                className="lg:col-span-3 flex flex-col items-center lg:items-end gap-5 order-3"
              >
                {/* Income Card */}
                <div className="bg-white dark:bg-card rounded-2xl p-4 shadow-[0_15px_35px_rgba(99,91,255,0.1)] border border-purple-100/80 dark:border-border/80 w-[220px] flex flex-col gap-1.5 transform rotate-2 hover:rotate-0 transition-transform duration-300">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-500/15 rounded-xl text-emerald-600"><ArrowUpRight className="h-4 w-4" /></div>
                    <span className="text-xs font-bold text-slate-500 dark:text-muted-foreground">Income</span>
                  </div>
                  <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">$4,000.00</p>
                  <div className="flex items-center text-xs font-bold text-emerald-600">
                    <ArrowUpRight className="h-3.5 w-3.5 mr-1 stroke-[3]" /> 4.5%
                  </div>
                </div>

                {/* Expenses Card */}
                <div className="bg-white dark:bg-card rounded-2xl p-4 shadow-[0_15px_35px_rgba(99,91,255,0.1)] border border-purple-100/80 dark:border-border/80 w-[220px] flex flex-col gap-1.5 transform -rotate-2 hover:rotate-0 transition-transform duration-300">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-rose-100 dark:bg-rose-500/15 rounded-xl text-rose-500"><ArrowDownLeft className="h-4 w-4" /></div>
                    <span className="text-xs font-bold text-slate-500 dark:text-muted-foreground">Expenses</span>
                  </div>
                  <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">$220.49</p>
                  <div className="flex items-center text-xs font-bold text-rose-500">
                    <ArrowDownLeft className="h-3.5 w-3.5 mr-1 stroke-[3]" /> 12.5%
                  </div>
                </div>
              </motion.div>

            </div>

            {/* Feature Highlights Bar (Horizontal Lavender Strip matching image) */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="w-full max-w-5xl mx-auto mt-14 bg-[#F1EEFF] dark:bg-card/70 backdrop-blur-md rounded-2xl p-4 md:p-5 border border-purple-200/60 dark:border-border/60 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left"
            >
              <div className="flex items-center gap-3 p-1.5">
                <div className="p-2.5 bg-purple-200/70 dark:bg-purple-500/20 rounded-full text-[#635BFF] shrink-0"><Lock className="h-5 w-5" /></div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-foreground">Bank-Level Security</h4>
                  <p className="text-[11px] text-slate-500 dark:text-muted-foreground font-medium">256-bit AES encryption</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-1.5">
                <div className="p-2.5 bg-emerald-100 dark:bg-emerald-500/20 rounded-full text-emerald-600 shrink-0"><Zap className="h-5 w-5" /></div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-foreground">Real-Time Insights</h4>
                  <p className="text-[11px] text-slate-500 dark:text-muted-foreground font-medium">Instant financial intelligence</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-1.5">
                <div className="p-2.5 bg-purple-200/70 dark:bg-purple-500/20 rounded-full text-[#635BFF] shrink-0"><Cpu className="h-5 w-5" /></div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-foreground">AI-Powered</h4>
                  <p className="text-[11px] text-slate-500 dark:text-muted-foreground font-medium">Smart automation</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-1.5">
                <div className="p-2.5 bg-amber-100 dark:bg-amber-500/20 rounded-full text-amber-600 shrink-0"><Shield className="h-5 w-5" /></div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-foreground">Your Data, Your Control</h4>
                  <p className="text-[11px] text-slate-500 dark:text-muted-foreground font-medium">Private & secure</p>
                </div>
              </div>
            </motion.div>

          </div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="py-24 border-t border-slate-200/60 dark:border-border/40 bg-white/50 dark:bg-muted/10 relative">
          <div className="container max-w-6xl px-4 md:px-6 mx-auto">
            <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
              <Badge variant="outline" className="bg-[#F0EEFF] text-[#635BFF] border-[#D8D2FF] font-bold px-3.5 py-1 rounded-full text-xs">
                Features
              </Badge>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
                Designed for Total Financial Control
              </h2>
              <p className="text-slate-500 dark:text-muted-foreground text-base sm:text-lg font-medium leading-relaxed">
                Everything you need to automate your money, forecast cash flow, and build long-term wealth.
              </p>
            </div>

            {/* 6 Feature Cards Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              
              {/* Card 1: Voice Expense Logging */}
              <motion.div whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300 }}>
                <Card className="h-full border-slate-200/80 dark:border-border/80 shadow-sm hover:shadow-xl transition-all rounded-3xl bg-white dark:bg-card overflow-hidden flex flex-col justify-between">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-3 bg-purple-50 dark:bg-purple-500/15 rounded-2xl"><Mic className="h-6 w-6 text-[#635BFF]" /></div>
                      <Badge variant="secondary" className="text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-slate-100 dark:bg-muted text-slate-600 dark:text-muted-foreground">
                        AI Speech
                      </Badge>
                    </div>
                    <CardTitle className="text-xl font-extrabold text-slate-900 dark:text-foreground pt-2">Voice Expense Logging</CardTitle>
                    <CardDescription className="text-xs font-medium text-slate-500 dark:text-muted-foreground leading-relaxed pt-1">
                      Log expenses instantly by speaking naturally in plain text or voice prompts with high speech-to-text accuracy.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="w-full h-24 bg-purple-50/60 dark:bg-purple-500/5 rounded-2xl border border-purple-100 dark:border-purple-500/10 flex items-center justify-center gap-1 px-4">
                      {[40, 65, 30, 80, 95, 45, 60, 100, 75, 35, 90, 50, 70, 40, 85, 60, 30, 75, 45, 80, 55, 35].map((h, i) => (
                        <div 
                          key={i} 
                          className="w-1.5 bg-gradient-to-t from-[#635BFF] to-[#8E44AD] rounded-full transition-all duration-300" 
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Card 2: Spending Pattern Analyzer */}
              <motion.div whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300 }}>
                <Card className="h-full border-slate-200/80 dark:border-border/80 shadow-sm hover:shadow-xl transition-all rounded-3xl bg-white dark:bg-card overflow-hidden flex flex-col justify-between">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-3 bg-purple-50 dark:bg-purple-500/15 rounded-2xl"><BarChart2 className="h-6 w-6 text-[#635BFF]" /></div>
                      <Badge variant="secondary" className="text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-slate-100 dark:bg-muted text-slate-600 dark:text-muted-foreground">
                        Analytics
                      </Badge>
                    </div>
                    <CardTitle className="text-xl font-extrabold text-slate-900 dark:text-foreground pt-2">Spending Pattern Analyzer</CardTitle>
                    <CardDescription className="text-xs font-medium text-slate-500 dark:text-muted-foreground leading-relaxed pt-1">
                      Deep AI analysis revealing peak spending days, weekend spikes, and recurring merchant dominance patterns.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="w-full h-24 bg-purple-50/60 dark:bg-purple-500/5 rounded-2xl border border-purple-100 dark:border-purple-500/10 flex items-end justify-between px-6 pb-3 pt-4 gap-2">
                      {[30, 45, 25, 60, 40, 90, 70, 50, 85, 35].map((val, idx) => (
                        <div key={idx} className="w-full flex flex-col items-center gap-1">
                          <div 
                            className={`w-full rounded-t-md transition-all ${idx === 5 || idx === 8 ? 'bg-[#635BFF]' : 'bg-purple-200 dark:bg-purple-500/30'}`} 
                            style={{ height: `${val}%` }}
                          />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Card 3: AI Spending Forecast */}
              <motion.div whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300 }}>
                <Card className="h-full border-slate-200/80 dark:border-border/80 shadow-sm hover:shadow-xl transition-all rounded-3xl bg-white dark:bg-card overflow-hidden flex flex-col justify-between">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-3 bg-purple-50 dark:bg-purple-500/15 rounded-2xl"><TrendingUp className="h-6 w-6 text-[#635BFF]" /></div>
                      <Badge variant="secondary" className="text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-slate-100 dark:bg-muted text-slate-600 dark:text-muted-foreground">
                        Predictive ML
                      </Badge>
                    </div>
                    <CardTitle className="text-xl font-extrabold text-slate-900 dark:text-foreground pt-2">AI Spending Forecast</CardTitle>
                    <CardDescription className="text-xs font-medium text-slate-500 dark:text-muted-foreground leading-relaxed pt-1">
                      Predictive machine learning models projecting your 90-day cash flow trajectory and cashflow risk alerts.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="w-full h-24 bg-purple-50/60 dark:bg-purple-500/5 rounded-2xl border border-purple-100 dark:border-purple-500/10 p-3 flex items-center justify-center">
                      <svg className="w-full h-full overflow-visible" viewBox="0 0 200 60">
                        <path d="M 10 45 Q 40 35, 70 40 T 130 25" fill="none" stroke="#635BFF" strokeWidth="3" />
                        <path d="M 130 25 Q 160 15, 190 20" fill="none" stroke="#635BFF" strokeWidth="3" strokeDasharray="4 4" />
                        <circle cx="130" cy="25" r="4" fill="#635BFF" />
                      </svg>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Card 4: Financial Health Score */}
              <motion.div whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300 }}>
                <Card className="h-full border-slate-200/80 dark:border-border/80 shadow-sm hover:shadow-xl transition-all rounded-3xl bg-white dark:bg-card overflow-hidden flex flex-col justify-between">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-3 bg-purple-50 dark:bg-purple-500/15 rounded-2xl"><Activity className="h-6 w-6 text-[#635BFF]" /></div>
                      <Badge variant="secondary" className="text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-slate-100 dark:bg-muted text-slate-600 dark:text-muted-foreground">
                        Diagnostic
                      </Badge>
                    </div>
                    <CardTitle className="text-xl font-extrabold text-slate-900 dark:text-foreground pt-2">Financial Health Score</CardTitle>
                    <CardDescription className="text-xs font-medium text-slate-500 dark:text-muted-foreground leading-relaxed pt-1">
                      Real-time diagnostic grade (0-100) evaluating your savings rate, budget discipline, debt ratio, and emergency reserves.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="w-full h-24 bg-purple-50/60 dark:bg-purple-500/5 rounded-2xl border border-purple-100 dark:border-purple-500/10 flex flex-col items-center justify-center relative">
                      <div className="relative flex items-center justify-center">
                        <svg className="w-28 h-16" viewBox="0 0 100 50">
                          <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="currentColor" className="text-slate-200 dark:text-muted/40" strokeWidth="8" strokeLinecap="round" />
                          <path d="M 10 50 A 40 40 0 0 1 80 20" fill="none" stroke="#635BFF" strokeWidth="8" strokeLinecap="round" />
                        </svg>
                        <div className="absolute top-4 text-center">
                          <span className="text-xl font-extrabold text-slate-900 dark:text-foreground">86</span>
                          <span className="text-[10px] font-bold text-slate-400 dark:text-muted-foreground">/100</span>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-emerald-600 -mt-1">Excellent</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Card 5: AI Financial Copilot */}
              <motion.div whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300 }}>
                <Card className="h-full border-slate-200/80 dark:border-border/80 shadow-sm hover:shadow-xl transition-all rounded-3xl bg-white dark:bg-card overflow-hidden flex flex-col justify-between">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-3 bg-purple-50 dark:bg-purple-500/15 rounded-2xl"><Bot className="h-6 w-6 text-[#635BFF]" /></div>
                      <Badge variant="secondary" className="text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-slate-100 dark:bg-muted text-slate-600 dark:text-muted-foreground">
                        Copilot Assistant
                      </Badge>
                    </div>
                    <CardTitle className="text-xl font-extrabold text-slate-900 dark:text-foreground pt-2">AI Financial Copilot</CardTitle>
                    <CardDescription className="text-xs font-medium text-slate-500 dark:text-muted-foreground leading-relaxed pt-1">
                      Conversational assistant built directly into your workspace to answer budget queries and savings opportunities.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="w-full bg-purple-50/60 dark:bg-purple-500/5 rounded-2xl border border-purple-100 dark:border-purple-500/10 p-3 flex flex-col gap-2">
                      <div className="self-end bg-white dark:bg-background border border-slate-200 dark:border-border text-[10px] font-semibold text-slate-800 dark:text-foreground px-3 py-1.5 rounded-2xl shadow-sm max-w-[90%]">
                        How much did I spend on food last month?
                      </div>
                      <div className="self-start bg-[#635BFF]/10 text-[10px] font-semibold text-[#635BFF] px-3 py-1.5 rounded-2xl border border-[#635BFF]/20 flex items-start gap-1.5 max-w-[95%]">
                        <Bot className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span>You spent $629.58 on Food & Dining, which is 18% higher than last month.</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Card 6: Bank-Grade Security */}
              <motion.div whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300 }}>
                <Card className="h-full border-slate-200/80 dark:border-border/80 shadow-sm hover:shadow-xl transition-all rounded-3xl bg-white dark:bg-card overflow-hidden flex flex-col justify-between">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-3 bg-purple-50 dark:bg-purple-500/15 rounded-2xl"><Shield className="h-6 w-6 text-[#635BFF]" /></div>
                      <Badge variant="secondary" className="text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-slate-100 dark:bg-muted text-slate-600 dark:text-muted-foreground">
                        AES 256
                      </Badge>
                    </div>
                    <CardTitle className="text-xl font-extrabold text-slate-900 dark:text-foreground pt-2">Bank-Grade Security</CardTitle>
                    <CardDescription className="text-xs font-medium text-slate-500 dark:text-muted-foreground leading-relaxed pt-1">
                      AES-256 encryption, multi-factor authentication protocols, and private client-side data protection.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="w-full h-24 bg-purple-50/60 dark:bg-purple-500/5 rounded-2xl border border-purple-100 dark:border-purple-500/10 flex items-center justify-center relative">
                      <div className="w-12 h-14 bg-gradient-to-tr from-[#635BFF] to-[#8E44AD] rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30">
                        <Lock className="h-6 w-6 text-white" />
                      </div>
                      <div className="absolute w-20 h-20 rounded-full border border-purple-300 dark:border-purple-500/30 animate-pulse pointer-events-none" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

            </div>
          </div>
        </section>

        {/* PRICING SECTION */}
        <section id="pricing" className="py-24 border-t border-slate-200/60 dark:border-border/40 relative">
          <div className="container max-w-6xl px-4 md:px-6 mx-auto">
            <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
              <Badge variant="outline" className="bg-[#F0EEFF] text-[#635BFF] border-[#D8D2FF] font-bold px-3.5 py-1 rounded-full text-xs">
                Pricing
              </Badge>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
                Simple, Transparent Pricing
              </h2>
              <p className="text-slate-500 dark:text-muted-foreground text-base sm:text-lg font-medium leading-relaxed">
                Choose the plan that best fits your financial goals. Upgrade or cancel anytime.
              </p>

              {/* Billing Cycle Switch */}
              <div className="pt-4 flex items-center justify-center gap-3">
                <span className={`text-xs font-extrabold ${billingCycle === 'monthly' ? 'text-slate-900 dark:text-foreground' : 'text-slate-400'}`}>Monthly</span>
                <button 
                  onClick={() => setBillingCycle(prev => prev === 'monthly' ? 'yearly' : 'monthly')}
                  className="w-12 h-6 rounded-full bg-[#635BFF]/20 border border-[#635BFF]/40 p-1 flex items-center transition-colors cursor-pointer"
                >
                  <div className={`w-4 h-4 rounded-full bg-[#635BFF] transition-transform ${billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
                <span className={`text-xs font-extrabold ${billingCycle === 'yearly' ? 'text-slate-900 dark:text-foreground' : 'text-slate-400'}`}>
                  Yearly <span className="text-emerald-600 font-extrabold ml-1">(Save 20%)</span>
                </span>
              </div>
            </div>

            {/* Pricing Cards Grid */}
            <div className="grid gap-8 md:grid-cols-3 max-w-6xl mx-auto items-stretch">
              {PRICING_PLANS.map((plan, idx) => {
                const currentPrice = billingCycle === 'yearly' ? plan.priceYearly : plan.priceMonthly
                return (
                  <motion.div 
                    key={idx}
                    whileHover={{ y: -6 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="flex"
                  >
                    <Card className={`w-full flex flex-col justify-between rounded-3xl border-slate-200/80 dark:border-border/80 shadow-md relative overflow-hidden bg-white dark:bg-card ${
                      plan.popular ? 'border-[#635BFF] shadow-2xl ring-2 ring-[#635BFF]/30' : ''
                    }`}>
                      {plan.popular && (
                        <div className="bg-[#635BFF] text-white text-[11px] font-extrabold uppercase tracking-widest text-center py-1.5">
                          MOST POPULAR
                        </div>
                      )}
                      <CardHeader className="pb-4">
                        <CardTitle className="text-2xl font-extrabold text-slate-900 dark:text-foreground">{plan.name}</CardTitle>
                        <CardDescription className="text-xs font-medium text-slate-500 dark:text-muted-foreground leading-relaxed pt-1">
                          {plan.description}
                        </CardDescription>
                        <div className="pt-6 flex items-baseline">
                          <span className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-foreground tracking-tight">
                            {currentPrice}
                          </span>
                          <span className="text-xs font-bold text-slate-400 ml-2">{plan.period}</span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6 flex-1 flex flex-col justify-between pt-0">
                        <div className="space-y-3 pt-2">
                          {plan.features.map((feat, fIdx) => (
                            <div key={fIdx} className="flex items-center gap-3 text-xs font-semibold text-slate-800 dark:text-foreground">
                              <div className="p-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 shrink-0">
                                <Check className="h-3.5 w-3.5 stroke-[3]" />
                              </div>
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-6">
                          <Link to={isAuthenticated ? "/dashboard" : "/register"}>
                            <Button 
                              variant={plan.buttonVariant} 
                              className={`w-full rounded-2xl font-bold h-12 text-sm transition-all ${
                                plan.popular 
                                  ? 'bg-[#635BFF] hover:bg-[#5249E0] text-white shadow-lg shadow-[#635BFF]/25' 
                                  : 'border-slate-200 dark:border-border hover:bg-slate-50 dark:hover:bg-muted'
                              }`}
                            >
                              {isAuthenticated ? "Go to Dashboard" : plan.cta}
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </section>

        {/* 14-DAY FREE TRIAL CTA BANNER (Pre-footer) */}
        <section className="py-12 px-4 max-w-6xl mx-auto">
          <div className="w-full bg-gradient-to-r from-[#5249E0] via-[#635BFF] to-[#8E44AD] rounded-3xl p-8 md:p-10 text-white shadow-2xl shadow-[#635BFF]/25 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
            <div className="flex items-center gap-4 relative z-10">
              <div className="p-3.5 bg-white/15 backdrop-blur-md rounded-2xl shrink-0">
                <Gift className="h-8 w-8 text-white" />
              </div>
              <div className="text-left">
                <h3 className="text-xl sm:text-2xl font-extrabold">14-Day Free Trial</h3>
                <p className="text-xs sm:text-sm text-purple-100 font-medium">No credit card required. Cancel anytime.</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 relative z-10 w-full md:w-auto">
              <span className="text-xs font-semibold text-purple-100 hidden lg:inline">
                Join 60K+ users already taking control of their finances.
              </span>
              <Link to={isAuthenticated ? "/dashboard" : "/register"} className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto h-12 px-7 rounded-2xl font-bold bg-white text-[#635BFF] hover:bg-purple-50 shadow-lg text-sm">
                  {isAuthenticated ? "Go to Dashboard" : "Get Started Now"} <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER SECTION */}
      <footer className="w-full border-t border-slate-200/60 dark:border-border/40 bg-[#0A0D14] text-slate-400 py-16 px-6 md:px-12 relative z-20">
        <div className="container max-w-6xl mx-auto flex flex-col gap-12">
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
            {/* Column 1: Logo & Socials */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="bg-[#635BFF] p-2 rounded-xl">
                  <Wallet className="h-5 w-5 text-white" />
                </div>
                <span className="font-extrabold text-xl tracking-tight text-white">AI Finance</span>
              </div>
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                AI-powered finance management for a smarter financial future.
              </p>
              <div className="flex items-center gap-3 pt-2">
                {/* Twitter / X */}
                <a href="#" className="p-2 bg-slate-900 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
                {/* LinkedIn */}
                <a href="#" className="p-2 bg-slate-900 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.7a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26z"/></svg>
                </a>
                {/* GitHub */}
                <a href="#" className="p-2 bg-slate-900 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>
                </a>
                {/* Instagram */}
                <a href="#" className="p-2 bg-slate-900 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
              </div>
            </div>

            {/* Column 2: Product */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Product</h4>
              <ul className="space-y-2 text-xs font-medium">
                <li><button onClick={() => scrollToSection("features")} className="hover:text-white transition-colors cursor-pointer">Features</button></li>
                <li><button onClick={() => scrollToSection("pricing")} className="hover:text-white transition-colors cursor-pointer">Pricing</button></li>
                <li><Link to="#" className="hover:text-white transition-colors">Security</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Roadmap</Link></li>
              </ul>
            </div>

            {/* Column 3: Resources */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Resources</h4>
              <ul className="space-y-2 text-xs font-medium">
                <li><Link to="#" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Help Center</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Guides</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">API Docs</Link></li>
              </ul>
            </div>

            {/* Column 4: Company */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Company</h4>
              <ul className="space-y-2 text-xs font-medium">
                <li><Link to="#" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Contact</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              </ul>
            </div>

          </div>

          <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <p>© 2026 AI Finance Inc. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link to="#" className="hover:text-slate-400 transition-colors">Terms of Service</Link>
              <Link to="#" className="hover:text-slate-400 transition-colors">Privacy Policy</Link>
              <Link to="#" className="hover:text-slate-400 transition-colors">Cookie Policy</Link>
              <Link to="#" className="hover:text-slate-400 transition-colors">Licenses</Link>
            </div>
          </div>

        </div>
      </footer>
    </PageTransition>
  )
}

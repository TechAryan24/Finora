import { useState } from "react"
import { motion } from "framer-motion"
import {
  Sparkles,
  TrendingUp,
  Bot,
  Target,
  ArrowUpRight
} from "lucide-react"

export function HeroSection() {
  const [activeTab, setActiveTab] = useState<"overview" | "forecast">("overview")

  return (
    <section className="relative pt-28 sm:pt-36 pb-20 md:pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Background Radial Glow (Indigo / Lavender Theme) */}
      <div 
        className="absolute top-12 left-1/2 -translate-x-1/2 w-[600px] sm:w-[900px] h-[450px] bg-indigo-500/15 dark:bg-indigo-600/20 rounded-full blur-[140px] pointer-events-none -z-10"
        aria-hidden="true"
      />
      <div 
        className="absolute top-48 right-10 w-[350px] h-[350px] bg-indigo-400/10 dark:bg-indigo-500/15 rounded-full blur-[100px] pointer-events-none -z-10"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        
        {/* Left Column: Copy & Actions */}
        <div className="lg:col-span-6 space-y-7 text-left">
          
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 shadow-sm text-xs font-bold text-[#4F46E5] dark:text-indigo-400"
          >
            <span className="flex h-2 w-2 rounded-full bg-[#4F46E5] animate-ping" />
            <Sparkles className="h-3.5 w-3.5 text-[#4F46E5] dark:text-indigo-400" />
            <span>FINORA INTELLIGENCE PLATFORM</span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl xl:text-7xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.05]"
          >
            Your{" "}
            <span className="relative inline-block text-[#4F46E5] dark:text-indigo-400 font-black">
              AI Financial
            </span>{" "}
            <br />
            Copilot for Smarter Money Decisions.
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-xl text-slate-600 dark:text-slate-400 font-normal leading-relaxed max-w-xl"
          >
            Finora automatically tracks spending, predicts future expenses, provides real-time financial insights, detects unusual transactions, and helps you achieve your wealth goals using intelligent AI.
          </motion.p>

        </div>

        {/* Right Column: Floating Overlapping AI Finance Workspace */}
        <div className="lg:col-span-6 relative mt-6 lg:mt-0">
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative mx-auto w-full max-w-lg lg:max-w-none"
          >
            {/* Main Interactive Glass Workspace Card */}
            <div className="finora-glass-card rounded-[32px] p-6 sm:p-7 relative z-10 shadow-2xl bg-white dark:bg-[#111726]">
              
              {/* Card Top Nav Bar */}
              <div className="flex items-center justify-between pb-5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                    <Sparkles className="h-4 w-4 fill-current" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Finora AI Workspace</h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Live Autonomous Financial Copilot</p>
                  </div>
                </div>

                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-full text-xs font-bold">
                  <button
                    onClick={() => setActiveTab("overview")}
                    className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                      activeTab === "overview" ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab("forecast")}
                    className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                      activeTab === "forecast" ? "bg-[#4F46E5] text-white shadow-sm" : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    Forecast AI
                  </button>
                </div>
              </div>

              {/* Net Worth & Cashflow Stat */}
              <div className="grid grid-cols-2 gap-4 my-5">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Total Net Worth</span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">$42,850</span>
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center">
                      <ArrowUpRight className="h-3.5 w-3.5" /> +14.2%
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 shadow-sm">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Monthly Cashflow</span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">+$3,420</span>
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center">
                      <ArrowUpRight className="h-3.5 w-3.5" /> +8.5%
                    </span>
                  </div>
                </div>
              </div>

              {/* Animated Cashflow Line Chart Widget */}
              <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 relative overflow-hidden">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
                    30-Day Expense & Income Trajectory
                  </span>
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-300">
                    AI Projected
                  </span>
                </div>

                <div className="h-28 w-full relative mt-3">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 400 100" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="heroIndigoGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 0 80 Q 80 40, 160 60 T 280 20 L 400 10 L 400 100 L 0 100 Z"
                      fill="url(#heroIndigoGrad)"
                    />
                    <path
                      d="M 0 80 Q 80 40, 160 60 T 280 20 L 400 10"
                      fill="none"
                      stroke="#4F46E5"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>

              {/* Recent Live Activity Bar */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-semibold text-slate-900 dark:text-white">AI Anomaly Shield Active</span>
                </div>
                <span className="text-slate-500 dark:text-slate-400 font-medium">0 threats detected</span>
              </div>

            </div>

            {/* FLOATING GLASS CARD 1: AI Copilot Chat Bubble (Top Right) */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -top-6 -right-4 sm:-right-8 z-20 max-w-[260px] p-3.5 rounded-2xl bg-white/95 dark:bg-[#111726]/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800/90 shadow-xl"
            >
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">Finora AI Copilot</span>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                    "You can save <span className="bg-indigo-50 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-300 px-1 rounded font-extrabold">$245</span> next month by optimizing unused subscriptions."
                  </p>
                </div>
              </div>
            </motion.div>

            {/* FLOATING GLASS CARD 2: Health Score Pill (Bottom Left) */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut", delay: 0.5 }}
              className="absolute -bottom-6 -left-4 sm:-left-8 z-20 p-4 rounded-2xl bg-white/95 dark:bg-[#111726]/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800/90 shadow-xl flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-[#4F46E5] flex items-center justify-center text-white font-black text-sm shadow-sm">
                94
              </div>
              <div>
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">Financial Health Score</p>
                <p className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">Top 5% Savings Ratio ✨</p>
              </div>
            </motion.div>

            {/* FLOATING CARD 3: Goal Progress Indicator */}
            <motion.div
              animate={{ x: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
              className="absolute top-1/2 -right-6 hidden sm:flex z-20 p-3.5 rounded-2xl bg-white/95 dark:bg-[#111726]/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800/90 shadow-lg items-center gap-3"
            >
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-400">
                <Target className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-900 dark:text-white">Vacation Fund</p>
                <div className="w-24 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mt-1 overflow-hidden">
                  <div className="w-4/5 h-full bg-[#4F46E5]" />
                </div>
              </div>
            </motion.div>

          </motion.div>

        </div>

      </div>
    </section>
  )
}

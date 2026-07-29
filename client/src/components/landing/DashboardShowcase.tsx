import { useState } from "react"
import { motion } from "framer-motion"
import {
  Bell,
  ArrowUpRight,
  ArrowDownLeft,
  Zap
} from "lucide-react"

export function DashboardShowcase() {
  const [activeTab, setActiveTab] = useState<"analytics" | "cashflow" | "forecast" | "notifications">("analytics")

  return (
    <section id="insights" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative overflow-hidden">
      
      {/* Background radial light */}
      <div 
        className="absolute top-1/2 right-0 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/15 dark:bg-indigo-600/20 rounded-full blur-[160px] pointer-events-none -z-10"
        aria-hidden="true"
      />

      <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-[#4F46E5] dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
          <span>COMMAND CENTER</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Interactive Dashboard Showcase
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg font-normal">
          Designed for speed, depth, and intelligence. Monitor income, spending, and AI forecasts in real time.
        </p>
      </div>

      {/* Browser Mockup Container */}
      <div className="relative max-w-6xl mx-auto">
        
        {/* Floating Pill Widget 1 (Top Left) */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          className="absolute -top-6 -left-4 sm:-left-8 z-20 p-3.5 rounded-2xl bg-white/95 dark:bg-[#111726]/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-xl flex items-center gap-3"
        >
          <div className="w-8 h-8 rounded-full bg-[#4F46E5] text-white flex items-center justify-center font-bold">
            <Zap className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">90-Day Prediction</span>
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">+$4,250 Net Surplus</span>
          </div>
        </motion.div>

        {/* Floating Pill Widget 2 (Bottom Right) */}
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut", delay: 0.5 }}
          className="absolute -bottom-6 -right-4 sm:-right-8 z-20 p-3.5 rounded-2xl bg-white/95 dark:bg-[#111726]/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-xl flex items-center gap-3"
        >
          <div className="w-8 h-8 rounded-full bg-[#4F46E5] text-white flex items-center justify-center font-bold">
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Smart Alert</span>
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">Electricity Bill Paid (-$112)</span>
          </div>
        </motion.div>

        {/* Mockup Frame */}
        <div className="finora-glass-card rounded-[32px] p-4 sm:p-7 shadow-2xl border border-slate-200/90 dark:border-slate-800/90 relative z-10 bg-white dark:bg-[#111726]">
          
          {/* Browser Header Bar */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700" />
              <div className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700" />
              <div className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-3 hidden sm:inline">
                https://app.finora.ai/dashboard
              </span>
            </div>

            {/* Showcase Tab Switcher */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-full text-xs font-bold gap-1">
              <button
                onClick={() => setActiveTab("analytics")}
                className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                  activeTab === "analytics" ? "bg-[#4F46E5] text-white shadow-sm" : "text-slate-600 dark:text-slate-400"
                }`}
              >
                Analytics
              </button>
              <button
                onClick={() => setActiveTab("cashflow")}
                className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                  activeTab === "cashflow" ? "bg-[#4F46E5] text-white shadow-sm" : "text-slate-600 dark:text-slate-400"
                }`}
              >
                Cashflow
              </button>
              <button
                onClick={() => setActiveTab("forecast")}
                className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                  activeTab === "forecast" ? "bg-[#4F46E5] text-white shadow-sm" : "text-slate-600 dark:text-slate-400"
                }`}
              >
                AI Forecast
              </button>
            </div>
          </div>

          {/* Internal Dashboard View */}
          <div className="pt-6 space-y-6">
            
            {/* Top Stat Ribbon */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Total Balance</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">$48,290.00</p>
                <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 mt-1">
                  <ArrowUpRight className="h-3.5 w-3.5" /> +12.4% vs last mo
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Monthly Income</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">$9,450.00</p>
                <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 mt-1">
                  <ArrowUpRight className="h-3.5 w-3.5" /> +6.8%
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Total Expenses</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">$3,820.00</p>
                <span className="text-[11px] font-bold text-rose-500 flex items-center gap-0.5 mt-1">
                  <ArrowDownLeft className="h-3.5 w-3.5" /> -4.1% (saved $160)
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Savings Target</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">84%</p>
                <span className="text-[11px] font-bold text-[#4F46E5] dark:text-indigo-400 flex items-center gap-0.5 mt-1">
                  ✨ On track for $50k goal
                </span>
              </div>
            </div>

            {/* Main Interactive Chart Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Chart View */}
              <div className="lg:col-span-8 p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {activeTab === "analytics" && "Spending Trends & Breakdown"}
                      {activeTab === "cashflow" && "Monthly Cashflow Trajectory"}
                      {activeTab === "forecast" && "90-Day AI Machine Learning Forecast"}
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Live synced with bank feeds</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-bold">
                    <span className="flex items-center gap-1 text-[#4F46E5] dark:text-indigo-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" /> Income
                    </span>
                    <span className="flex items-center gap-1 text-rose-500">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Expenses
                    </span>
                  </div>
                </div>

                <div className="h-48 w-full relative pt-2">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 500 120" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="dashIndigoGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <line x1="0" y1="30" x2="500" y2="30" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                    <line x1="0" y1="70" x2="500" y2="70" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                    
                    <path
                      d="M 0 100 Q 100 50, 200 70 T 350 30 L 500 20 L 500 120 L 0 120 Z"
                      fill="url(#dashIndigoGrad)"
                    />
                    <path
                      d="M 0 100 Q 100 50, 200 70 T 350 30 L 500 20"
                      fill="none"
                      stroke="#4F46E5"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <div className="flex justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-3">
                  <span>Week 1</span>
                  <span>Week 2</span>
                  <span>Week 3</span>
                  <span>Week 4</span>
                  <span>Forecast (+30d)</span>
                </div>
              </div>

              {/* Category Breakdown & Smart AI Notifications */}
              <div className="lg:col-span-4 p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 space-y-3">
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mb-2">Smart AI Notifications</h4>
                
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                    <span>✨ Subscription Alert</span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-extrabold">Saved $45</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Finora auto-negotiated your cloud plan renewal down by 20%.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                    <span>⚡ Surplus Insight</span>
                    <span className="text-[10px] text-[#4F46E5] dark:text-indigo-400 font-extrabold">+$620</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Higher than expected cash balance. Transferring surplus to High-Yield Savings.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                    <span>🛡️ Fraud Anomaly Shield</span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-extrabold">Safe</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    0 unverified card authorizations detected across linked accounts.
                  </p>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  )
}

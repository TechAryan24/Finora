import { motion } from "framer-motion"
import {
  Brain,
  Scan,
  Mic,
  PieChart,
  Activity,
  TrendingUp
} from "lucide-react"

export function SmartFeaturesSection() {
  const SMART_FEATURES = [
    {
      id: 1,
      icon: Brain,
      title: "AI Expense Tracking",
      desc: "Automatically categorizes 100% of transactions with neural merchant mapping.",
      badge: "Categorization",
      widget: (
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-slate-900 dark:text-white flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#4F46E5]" /> Shopping & Tech
            </span>
            <span className="font-extrabold text-slate-900 dark:text-white">42% ($840)</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-[#4F46E5] rounded-full w-[42%]" />
          </div>
          <div className="flex items-center justify-between text-[11px] font-semibold pt-1">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Food & Dining
            </span>
            <span className="font-bold text-slate-500 dark:text-slate-400">28% ($560)</span>
          </div>
        </div>
      )
    },
    {
      id: 2,
      icon: Scan,
      title: "Receipt Scanner",
      desc: "Snap a photo of any receipt. OCR instantly extracts tax, total, merchant, and line items.",
      badge: "OCR Vision",
      widget: (
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 relative overflow-hidden flex items-center justify-between text-xs">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">Target Store #482</span>
            <p className="font-extrabold text-slate-900 dark:text-white">$148.50</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-300 text-[10px] font-extrabold">
            Parsed ✨
          </span>
          <div className="absolute inset-x-0 bottom-0 h-1 bg-[#4F46E5] animate-pulse" />
        </div>
      )
    },
    {
      id: 3,
      icon: Mic,
      title: "Voice Transaction Entry",
      desc: "Speak naturally: 'I spent $25 on Uber'. Finora logs and categorizes it in under a second.",
      badge: "Speech AI",
      widget: (
        <div className="p-3 rounded-2xl bg-slate-900 dark:bg-slate-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#4F46E5] text-white flex items-center justify-center font-bold">
              <Mic className="h-3 w-3" />
            </div>
            <span className="text-[11px] font-semibold text-slate-200">"Spent $20 on Starbucks"</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-1 h-3 bg-[#4F46E5] rounded-full animate-bounce" />
            <span className="w-1 h-5 bg-[#4F46E5] rounded-full animate-bounce delay-100" />
            <span className="w-1 h-2 bg-[#4F46E5] rounded-full animate-bounce delay-200" />
          </div>
        </div>
      )
    },
    {
      id: 4,
      icon: PieChart,
      title: "Budget Planner",
      desc: "Dynamic spending guardrails that auto-adjust based on upcoming bills and seasonal trends.",
      badge: "Autonomous",
      widget: (
        <div className="space-y-2">
          <div className="flex justify-between text-[11px] font-bold">
            <span className="text-slate-900 dark:text-white">Monthly Household Budget</span>
            <span className="text-emerald-600 dark:text-emerald-400">68% used</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-[#4F46E5] rounded-full w-[68%]" />
          </div>
        </div>
      )
    },
    {
      id: 5,
      icon: Activity,
      title: "Financial Health Score",
      desc: "Comprehensive diagnostic analyzing liquidity, debt ratio, savings velocity, and reserves.",
      badge: "Diagnostic",
      widget: (
        <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 rounded-full border-4 border-[#4F46E5] flex items-center justify-center font-black text-xs text-[#4F46E5] dark:text-indigo-400">
            94
          </div>
          <div>
            <span className="text-xs font-bold text-slate-900 dark:text-white block">Excellent Health</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">Calculated 2 mins ago</span>
          </div>
        </div>
      )
    },
    {
      id: 6,
      icon: TrendingUp,
      title: "AI Spending Forecast",
      desc: "Look 90 days into the future. Predict account balances, low balance risks, and surplus windows.",
      badge: "Predictive",
      widget: (
        <div className="h-10 w-full relative">
          <svg className="w-full h-full" viewBox="0 0 200 40">
            <path
              d="M 0 35 Q 50 20, 100 25 T 200 5 L 200 40 L 0 40 Z"
              fill="rgba(79, 70, 229, 0.2)"
            />
            <path
              d="M 0 35 Q 50 20, 100 25 T 200 5"
              fill="none"
              stroke="#4F46E5"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      )
    }
  ]

  return (
    <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-[#4F46E5] dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
          <span>INTELLIGENT CAPABILITIES</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Smart Features Designed for Total Control
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg font-normal">
          Every tool is precision-engineered to eliminate friction and give you unmatched financial visibility.
        </p>
      </div>

      {/* 3x2 Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SMART_FEATURES.map((feat) => {
          const IconComponent = feat.icon
          return (
            <motion.div
              key={feat.id}
              whileHover={{ y: -6 }}
              className="finora-glass-card rounded-[28px] p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 relative border border-slate-200/80 dark:border-slate-800/80 hover:border-[#4F46E5] dark:hover:border-indigo-500 hover:shadow-xl bg-white dark:bg-[#111726]"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center shadow-sm">
                    <IconComponent className="h-6 w-6" />
                  </div>
                  <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {feat.badge}
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">
                  {feat.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal mb-6">
                  {feat.desc}
                </p>
              </div>

              {/* Interactive Micro-Widget Preview */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                {feat.widget}
              </div>
            </motion.div>
          )
        })}
      </div>

    </section>
  )
}

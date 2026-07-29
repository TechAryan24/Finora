import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, RefreshCw, ArrowUpRight } from "lucide-react"

const INSIGHT_ITEMS = [
  {
    id: 1,
    title: "Dining Out Surge",
    desc: "You spent 18% more on dining this month. Reducing weekend orders by 1 frame saves $140.",
    tag: "Expense Alert",
    impact: "-$140/mo"
  },
  {
    id: 2,
    title: "Subscription Optimization",
    desc: "You can save $245 next month by reducing 3 redundant streaming & SaaS subscriptions.",
    tag: "High Savings",
    impact: "+$245/mo"
  },
  {
    id: 3,
    title: "Weekend Spending Trend",
    desc: "Weekend spending is increasing (+32% on Saturdays). Setting a $90 cap secures your budget.",
    tag: "Pattern Detection",
    impact: "Behavioral"
  },
  {
    id: 4,
    title: "Savings Goal Acceleration",
    desc: "Your emergency fund savings goal will be achieved 2 months early at current trajectory!",
    tag: "Goal Milestone",
    impact: "+2 Months Early"
  }
]

export function AIInsightsSection() {
  const [currentGroup, setCurrentGroup] = useState(0)

  const handleNextInsight = () => {
    setCurrentGroup((prev) => (prev + 1) % 2)
  }

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      
      {/* Background Soft Glow */}
      <div 
        className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[550px] h-[350px] bg-indigo-500/15 dark:bg-indigo-600/20 rounded-full blur-[140px] pointer-events-none -z-10"
        aria-hidden="true"
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-[#4F46E5] dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5 fill-current" />
            <span>AUTONOMOUS INTELLIGENCE</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Real-Time AI Insights
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base font-normal">
            Finora constantly scans transactions in the background to surface actionable financial intelligence before you even look.
          </p>
        </div>

        <button
          onClick={handleNextInsight}
          className="finora-primary-btn px-6 py-3 rounded-full font-bold text-xs flex items-center gap-2 shrink-0 cursor-pointer shadow-md shadow-indigo-500/25"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Generate New Insight</span>
        </button>
      </div>

      {/* Floating Cards Display Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AnimatePresence mode="wait">
          {INSIGHT_ITEMS.slice(currentGroup * 2, currentGroup * 2 + 2).map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="finora-glass-card rounded-[32px] p-7 border border-slate-200/90 dark:border-slate-800/90 shadow-xl flex flex-col justify-between hover:border-[#4F46E5] dark:hover:border-indigo-500 transition-all bg-white dark:bg-[#111726]"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#4F46E5] text-white">
                    {item.tag}
                  </span>
                  <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-200/60 dark:border-emerald-800/60">
                    <ArrowUpRight className="h-3.5 w-3.5" /> {item.impact}
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">
                  "{item.title}"
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  {item.desc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Generated just now • Autonomous Neural Engine</span>
                <span className="font-extrabold text-[#4F46E5] dark:text-indigo-400 cursor-pointer hover:underline">Apply Recommendation &rarr;</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </section>
  )
}

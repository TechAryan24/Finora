import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Bot,
  Sparkles,
  Send,
  TrendingUp,
  PieChart,
  Bell,
  RefreshCw,
  Zap
} from "lucide-react"

interface ChatPreset {
  id: string
  question: string
  answer: string
  metrics: { label: string; value: string; highlight?: boolean }[]
  recommendation: string
}

const CHAT_PRESETS: ChatPreset[] = [
  {
    id: "vacation",
    question: "Can I afford a vacation next month?",
    answer: "Based on your income forecast ($6,450) and fixed expenses ($3,100), you will have $1,850 surplus. Allocating $1,200 for a trip keeps your emergency fund 100% intact.",
    metrics: [
      { label: "Projected Surplus", value: "$1,850" },
      { label: "Recommended Trip Budget", value: "$1,200", highlight: true },
      { label: "Emergency Reserve", value: "$12,400" }
    ],
    recommendation: "Approved! Book after your July 15th payday for optimal cash flow buffer."
  },
  {
    id: "subscriptions",
    question: "How can I reduce monthly subscriptions?",
    answer: "Finora identified 3 inactive subscriptions (Gym app, Streaming Tier 2, Cloud storage) totaling $64/month ($768/year).",
    metrics: [
      { label: "Total Subscriptions", value: "$182/mo" },
      { label: "Unused Services", value: "3 detected", highlight: true },
      { label: "Potential Annual Savings", value: "$768" }
    ],
    recommendation: "Click below to auto-cancel non-essential recurring plans with 1 click."
  },
  {
    id: "dining",
    question: "Analyze my dining out expenses this month.",
    answer: "You spent $540 on dining out this month (+18% vs June average). Weekend spending accounts for 72% of dining expenses.",
    metrics: [
      { label: "Current Month Dining", value: "$540" },
      { label: "Average Budget", value: "$450" },
      { label: "Over-budget Delta", value: "+$90", highlight: true }
    ],
    recommendation: "Setting a weekend limit of $80 will save you $180 next month."
  }
]

const FEATURE_CARDS = [
  {
    title: "Spending Analysis",
    desc: "AI categorizes every transaction and breaks down behavioral trends automatically.",
    icon: PieChart,
    badge: "Real-time"
  },
  {
    title: "Budget Suggestions",
    desc: "Autonomous limit recommendations tuned to your lifestyle and savings targets.",
    icon: Sparkles,
    badge: "Smart"
  },
  {
    title: "Subscription Detection",
    desc: "Identifies duplicate streaming services, hidden renewals, and rate increases.",
    icon: RefreshCw,
    badge: "Automated"
  },
  {
    title: "Bill Reminders",
    desc: "Never miss a due date with predictive cashflow warnings 5 days before bills arrive.",
    icon: Bell,
    badge: "Predictive"
  },
  {
    title: "Investment Insights",
    desc: "Scans portfolio allocation and suggests low-fee index opportunities.",
    icon: TrendingUp,
    badge: "Portfolio"
  },
  {
    title: "Savings Opportunities",
    desc: "Uncovers small daily leaks and turns them into automated compound growth.",
    icon: Zap,
    badge: "Growth"
  }
]

export function AICopilotSection() {
  const [selectedPreset, setSelectedPreset] = useState<ChatPreset>(CHAT_PRESETS[0])

  return (
    <section id="copilot" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      {/* Background Soft Glow */}
      <div 
        className="absolute top-1/2 left-0 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/15 dark:bg-indigo-600/20 rounded-full blur-[140px] pointer-events-none -z-10"
        aria-hidden="true"
      />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-[#4F46E5] dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
          <Bot className="h-3.5 w-3.5" />
          <span>AI FINANCIAL ADVISOR</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Meet Your Personal AI Financial Advisor
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg font-normal">
          Ask questions in plain English. Get instant, mathematically verified answers backed by your live accounts.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        
        {/* Left Side: Interactive AI Chat Interface */}
        <div className="lg:col-span-6 space-y-4">
          <div className="finora-glass-card rounded-[32px] p-6 sm:p-7 shadow-xl relative overflow-hidden bg-white dark:bg-[#111726]">
            
            {/* Chat Window Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#4F46E5] text-white flex items-center justify-center font-bold shadow-md shadow-indigo-500/20">
                  <Sparkles className="h-5 w-5 fill-current" />
                </div>
                <div>
                  <h4 className="font-extrabold text-base text-slate-900 dark:text-white">Finora Copilot</h4>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Active • Neural Model 4.5
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white">
                Live Demo
              </span>
            </div>

            {/* Quick Prompt Selector Pills */}
            <div className="my-4 space-y-2">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Try Asking:
              </span>
              <div className="flex flex-wrap gap-2">
                {CHAT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => setSelectedPreset(preset)}
                    className={`text-xs px-3.5 py-1.5 rounded-full font-semibold transition-all cursor-pointer ${
                      selectedPreset.id === preset.id
                        ? "bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/20"
                        : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    "{preset.question}"
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Chat Stream */}
            <div className="space-y-4 my-5 bg-slate-50/70 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
              {/* User Message */}
              <div className="flex justify-end">
                <div className="bg-[#4F46E5] text-white px-4 py-2.5 rounded-2xl rounded-tr-none text-xs font-medium max-w-[85%] shadow-sm">
                  {selectedPreset.question}
                </div>
              </div>

              {/* AI Response Message */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedPreset.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center shrink-0 font-bold text-xs">
                    AI
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl rounded-tl-none border border-slate-200/80 dark:border-slate-800 text-xs text-slate-900 dark:text-white space-y-3 shadow-sm w-full">
                    <p className="leading-relaxed font-normal">
                      {selectedPreset.answer}
                    </p>

                    {/* Breakdown Metrics */}
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {selectedPreset.metrics.map((m, idx) => (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-xl text-center ${
                            m.highlight
                              ? "bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800"
                              : "bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800"
                          }`}
                        >
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
                            {m.label}
                          </span>
                          <span className="font-extrabold text-xs text-[#4F46E5] dark:text-indigo-400 mt-0.5 block">
                            {m.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Action Recommendation */}
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center gap-2 text-[11px] font-semibold text-slate-900 dark:text-white">
                      <Sparkles className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400 shrink-0" />
                      <span>{selectedPreset.recommendation}</span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Input Mockup */}
            <div className="relative flex items-center">
              <input
                type="text"
                readOnly
                value={`Asking: "${selectedPreset.question}"`}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full py-3 pl-4 pr-12 text-xs text-slate-500 dark:text-slate-400 focus:outline-none"
              />
              <button
                aria-label="Send query"
                className="absolute right-1.5 w-8 h-8 rounded-full bg-[#4F46E5] text-white flex items-center justify-center cursor-pointer shadow-sm"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>

          </div>
        </div>

        {/* Right Side: 6 Floating Feature Cards */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FEATURE_CARDS.map((feat, idx) => {
            const IconComponent = feat.icon
            return (
              <motion.div
                key={idx}
                whileHover={{ y: -4, scale: 1.02 }}
                className="finora-glass-card rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800/80 transition-all shadow-sm hover:shadow-md hover:border-[#4F46E5] dark:hover:border-indigo-500 group bg-white dark:bg-[#111726]"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center group-hover:bg-[#4F46E5] group-hover:text-white transition-colors">
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {feat.badge}
                  </span>
                </div>
                <h4 className="font-extrabold text-base text-slate-900 dark:text-white mb-1.5">
                  {feat.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  {feat.desc}
                </p>
              </motion.div>
            )
          })}
        </div>

      </div>
    </section>
  )
}

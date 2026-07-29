import { motion } from "framer-motion"
import { Check, X, Sparkles, AlertCircle } from "lucide-react"

export function ComparisonSection() {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-[#4F46E5] dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
          <span>THE FINORA DIFFERENCE</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Why Modern Wealth Requires Finora
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg font-normal">
          Traditional finance apps tell you where your money *went*. Finora tells you where your money is *going* and how to multiply it.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto items-stretch">
        
        {/* TRADITIONAL FINANCE APPS (Negative Card) */}
        <motion.div
          whileHover={{ y: -4 }}
          className="rounded-[32px] p-7 sm:p-8 bg-slate-50 dark:bg-[#111726]/60 border border-slate-200/90 dark:border-slate-800/90 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-xs">
                  <X className="h-4 w-4 stroke-[3]" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Traditional Apps</h3>
              </div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Legacy Systems</span>
            </div>

            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
                <div className="w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                  <X className="h-3 w-3" />
                </div>
                <span><strong>Manual Data Entry:</strong> Hours wasted logging receipts and tagging spending manually.</span>
              </li>

              <li className="flex items-start gap-3 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
                <div className="w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                  <X className="h-3 w-3" />
                </div>
                <span><strong>Static Spreadsheets:</strong> Fixed monthly pie charts that provide zero predictive guidance.</span>
              </li>

              <li className="flex items-start gap-3 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
                <div className="w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                  <X className="h-3 w-3" />
                </div>
                <span><strong>No Intelligence:</strong> Cannot answer natural questions like "Can I afford this purchase?".</span>
              </li>

              <li className="flex items-start gap-3 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
                <div className="w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                  <X className="h-3 w-3" />
                </div>
                <span><strong>Hidden Subscriptions Missed:</strong> Silent recurring bill price hikes go undetected.</span>
              </li>

              <li className="flex items-start gap-3 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
                <div className="w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                  <X className="h-3 w-3" />
                </div>
                <span><strong>Backward Looking:</strong> Only shows past history, giving no 90-day cashflow foresight.</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>High friction & reactive decision making.</span>
          </div>
        </motion.div>

        {/* FINORA AI (Positive Card) */}
        <motion.div
          whileHover={{ y: -4 }}
          className="finora-glass-card rounded-[32px] p-7 sm:p-8 border-2 border-[#4F46E5] dark:border-indigo-500 shadow-2xl relative overflow-hidden flex flex-col justify-between bg-white dark:bg-[#111726]"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center font-bold shadow-md shadow-indigo-500/20">
                  <Sparkles className="h-4 w-4 fill-current" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Finora AI Platform</h3>
              </div>
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#4F46E5] text-white">
                AI-Native
              </span>
            </div>

            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </div>
                <span><strong>AI Powered Copilot:</strong> Real-time financial advisor answering any query in seconds.</span>
              </li>

              <li className="flex items-start gap-3 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </div>
                <span><strong>90-Day Predictive Forecasting:</strong> Machine learning projects account balances and shortfalls.</span>
              </li>

              <li className="flex items-start gap-3 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </div>
                <span><strong>Personalized Guidance:</strong> Proactive alerts that auto-save surplus cash and optimize budgets.</span>
              </li>

              <li className="flex items-start gap-3 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </div>
                <span><strong>Automatic Categorization:</strong> Neural mapping tags merchants and detects unused subscriptions.</span>
              </li>

              <li className="flex items-start gap-3 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </div>
                <span><strong>OCR Receipt & Voice Entry:</strong> Zero friction logging via instant camera scan or voice command.</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 p-4 rounded-2xl bg-[#4F46E5] text-white text-xs font-bold flex items-center justify-between shadow-md shadow-indigo-500/20">
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-white fill-current" />
              <span>Proactive, effortless wealth growth.</span>
            </span>
            <span className="text-indigo-200">100% Automated</span>
          </div>
        </motion.div>

      </div>
    </section>
  )
}

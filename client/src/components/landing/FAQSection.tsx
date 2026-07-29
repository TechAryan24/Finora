import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, HelpCircle } from "lucide-react"

const FAQS = [
  {
    q: "How does Finora's AI Copilot analyze my finances?",
    a: "Finora connects to your bank feeds using read-only, bank-grade 256-bit AES encryption. Our local neural models categorize transactions, project 90-day cashflow trajectories, and highlight subscription price hikes without storing raw credentials."
  },
  {
    q: "Is my financial data sold or used for public AI training?",
    a: "Never. Finora operates under strict zero-data-retention and zero-training policies. Your financial records are strictly private and encrypted."
  },
  {
    q: "Can I try Finora for free?",
    a: "Yes! Our Starter plan is 100% free forever. You can upgrade to Pro AI anytime with a 14-day free trial."
  },
  {
    q: "How does the Voice and OCR receipt scanning work?",
    a: "Our Vision OCR instantly parses merchant names, taxes, totals, and line items from camera snapshots. Voice entry uses high-precision speech-to-text to automatically log cash purchases in under 1 second."
  },
  {
    q: "Can I export my financial reports for tax purposes?",
    a: "Absoluty. Finora provides 1-click CSV, PDF, and QuickBooks/Xero export compatibility."
  }
]

export function FAQSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx)
  }

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      
      <div className="text-center space-y-4 mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-[#4F46E5] dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
          <HelpCircle className="h-3.5 w-3.5" />
          <span>GOT QUESTIONS?</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Frequently Asked Questions
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-base font-normal">
          Everything you need to know about Finora's AI platform and security.
        </p>
      </div>

      <div className="space-y-4">
        {FAQS.map((faq, idx) => {
          const isOpen = openIdx === idx
          return (
            <div
              key={idx}
              className="finora-glass-card rounded-2xl border border-slate-200/90 dark:border-slate-800/90 overflow-hidden transition-all bg-white dark:bg-[#111726]"
            >
              <button
                onClick={() => toggle(idx)}
                className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <span className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
                  {faq.q}
                </span>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-300 ${
                    isOpen ? "rotate-180 bg-[#4F46E5] text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <ChevronDown className="h-4 w-4" />
                </div>
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-6 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-4">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>

    </section>
  )
}

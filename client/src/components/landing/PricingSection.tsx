import { useState } from "react"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { Check, Sparkles, ArrowRight } from "lucide-react"

export function PricingSection() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly")

  const PLANS = [
    {
      name: "Starter",
      monthly: "$0",
      yearly: "$0",
      period: "forever free",
      desc: "Essential personal expense tracking & basic account sync.",
      features: [
        "Manual & basic bank sync",
        "Up to 2 connected accounts",
        "Standard monthly reports",
        "Basic categorization",
        "Email customer support"
      ],
      cta: "Get Started Free",
      popular: false
    },
    {
      name: "Pro AI",
      monthly: "$12",
      yearly: "$10",
      period: "per month",
      desc: "Full autonomous AI suite for total cashflow optimization & forecasting.",
      features: [
        "Everything in Starter",
        "Unlimited bank & card connections",
        "AI Copilot conversational advisor",
        "90-Day predictive cashflow forecast",
        "OCR Receipt scanner & Voice entry",
        "Risk & fraud anomaly shield",
        "Priority 24/7 support"
      ],
      cta: "Start Free Trial",
      popular: true
    },
    {
      name: "Enterprise",
      monthly: "$29",
      yearly: "$23",
      period: "per month",
      desc: "Advanced wealth management for multi-user family offices & founders.",
      features: [
        "Everything in Pro AI",
        "Fine-tuned custom AI models",
        "Multi-user team collaboration",
        "Tax export & CSV compliance APIs",
        "Dedicated financial account manager",
        "Custom API rate limits"
      ],
      cta: "Contact Sales",
      popular: false
    }
  ]

  return (
    <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-[#4F46E5] dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
          <span>TRANSPARENT PRICING</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Simple Plans for Every Financial Goal
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg font-normal">
          No hidden fees or surprises. Cancel anytime with complete data portability.
        </p>

        {/* Billing Cycle Switch */}
        <div className="pt-4 flex items-center justify-center gap-3">
          <span className={`text-xs font-extrabold ${billingCycle === "monthly" ? "text-slate-900 dark:text-white" : "text-slate-500"}`}>
            Monthly
          </span>
          <button
            onClick={() => setBillingCycle((prev) => (prev === "monthly" ? "yearly" : "monthly"))}
            className="w-14 h-7 rounded-full bg-slate-200 dark:bg-slate-800 p-1 flex items-center transition-colors cursor-pointer"
          >
            <div
              className={`w-5 h-5 rounded-full bg-[#4F46E5] transition-transform ${
                billingCycle === "yearly" ? "translate-x-7" : "translate-x-0"
              }`}
            />
          </button>
          <span className={`text-xs font-extrabold ${billingCycle === "yearly" ? "text-slate-900 dark:text-white" : "text-slate-500"}`}>
            Yearly <span className="text-emerald-600 dark:text-emerald-400 font-extrabold ml-1">(Save 20%)</span>
          </span>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
        {PLANS.map((plan, idx) => {
          const price = billingCycle === "yearly" ? plan.yearly : plan.monthly
          return (
            <motion.div
              key={idx}
              whileHover={{ y: -6 }}
              className={`finora-glass-card rounded-[32px] p-7 sm:p-8 flex flex-col justify-between relative overflow-hidden transition-all duration-300 bg-white dark:bg-[#111726] ${
                plan.popular ? "border-2 border-[#4F46E5] dark:border-indigo-500 shadow-2xl ring-4 ring-indigo-500/20" : "border border-slate-200/90 dark:border-slate-800/90"
              }`}
            >
              {plan.popular && (
                <div className="bg-[#4F46E5] text-white text-[10px] font-black uppercase tracking-widest text-center py-1 absolute top-0 left-0 right-0">
                  MOST POPULAR • AI POWERED
                </div>
              )}

              <div className={plan.popular ? "pt-3" : ""}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">{plan.name}</h3>
                  {plan.popular && <Sparkles className="h-5 w-5 text-[#4F46E5] dark:text-indigo-400 fill-current" />}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-6 font-normal">
                  {plan.desc}
                </p>

                <div className="flex items-baseline mb-6">
                  <span className="text-5xl font-black text-slate-900 dark:text-white tracking-tight">{price}</span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-2">{plan.period}</span>
                </div>

                <ul className="space-y-3 mb-8 pt-4 border-t border-slate-100 dark:border-slate-800">
                  {plan.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2.5 text-xs font-semibold text-slate-900 dark:text-white">
                      <div className="w-4 h-4 rounded-full bg-indigo-50 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center shrink-0 font-bold">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </div>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <Link to="/register">
                  <button
                    className={`w-full h-12 rounded-full font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      plan.popular
                        ? "finora-primary-btn shadow-lg shadow-indigo-500/25"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    <span>{plan.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </Link>
              </div>
            </motion.div>
          )
        })}
      </div>

    </section>
  )
}

import { motion } from "framer-motion"
import { ShieldCheck, Lock, EyeOff, Server, Key, Award, CheckCircle2 } from "lucide-react"

export function SecuritySection() {
  const SECURITY_CARDS = [
    {
      icon: ShieldCheck,
      title: "Bank-Grade Encryption",
      desc: "All financial data is protected using 256-bit AES encryption at rest and TLS 1.3 in transit.",
      badge: "256-bit AES"
    },
    {
      icon: EyeOff,
      title: "Private AI Architecture",
      desc: "Your personal financial transactions are processed locally and never trained on global public models.",
      badge: "Zero Training"
    },
    {
      icon: Lock,
      title: "Secure Authentication",
      desc: "Hardware security keys, 2FA multi-factor authentication, and biometric passkeys standard.",
      badge: "Passkeys / 2FA"
    },
    {
      icon: Key,
      title: "End-to-End Vault Data",
      desc: "Read-only bank connections tokenized via Plaid and Supabase Vault with zero direct credential storage.",
      badge: "Read-Only Sync"
    }
  ]

  return (
    <section id="security" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-[#4F46E5] dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>BANK-GRADE PRIVACY</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Uncompromised Security & Data Privacy
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg font-normal">
          We protect your money and data with the same cryptographic protocols used by top global financial institutions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {SECURITY_CARDS.map((card, idx) => {
          const IconComponent = card.icon
          return (
            <motion.div
              key={idx}
              whileHover={{ y: -5 }}
              className="finora-glass-card rounded-[28px] p-6 border border-slate-200/90 dark:border-slate-800/90 shadow-sm hover:shadow-lg flex flex-col justify-between bg-white dark:bg-[#111726]"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center font-bold shadow-sm">
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                    {card.badge}
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  {card.desc}
                </p>
              </div>

              <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-[11px] font-bold text-slate-900 dark:text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Verified Compliance</span>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Trust Badges Bar */}
      <div className="mt-14 p-6 rounded-[28px] bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-around gap-6 text-center">
        <div className="flex items-center gap-2 font-bold text-xs text-slate-900 dark:text-white">
          <Award className="h-5 w-5 text-[#4F46E5] dark:text-indigo-400" />
          <span>SOC2 Type II Certified</span>
        </div>
        <div className="flex items-center gap-2 font-bold text-xs text-slate-900 dark:text-white">
          <Server className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <span>ISO 27001 Data Centers</span>
        </div>
        <div className="flex items-center gap-2 font-bold text-xs text-slate-900 dark:text-white">
          <Lock className="h-5 w-5 text-slate-700 dark:text-slate-300" />
          <span>GDPR & CCPA Compliant</span>
        </div>
        <div className="flex items-center gap-2 font-bold text-xs text-slate-900 dark:text-white">
          <ShieldCheck className="h-5 w-5 text-rose-500" />
          <span>Read-Only Plaid API Sync</span>
        </div>
      </div>

    </section>
  )
}

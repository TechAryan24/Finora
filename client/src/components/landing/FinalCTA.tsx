import { Link } from "react-router-dom"
import { ArrowRight, Sparkles, Calendar } from "lucide-react"

interface FinalCTAProps {
  onOpenDemo: () => void
}

export function FinalCTA({ onOpenDemo }: FinalCTAProps) {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="relative rounded-[36px] bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-10 sm:p-16 text-center text-white overflow-hidden shadow-2xl border border-slate-800">
        
        {/* Glowing Indigo Radial Lights */}
        <div 
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-indigo-500/25 rounded-full blur-[140px] pointer-events-none"
          aria-hidden="true"
        />
        <div 
          className="absolute -bottom-24 right-10 w-[350px] h-[350px] bg-indigo-400/20 rounded-full blur-[120px] pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-indigo-300 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="h-4 w-4 fill-current" />
            <span>JOIN THE MONEY REVOLUTION</span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Ready to Let AI Manage Your Money?
          </h2>

          <p className="text-slate-300 text-base sm:text-lg font-normal max-w-xl mx-auto leading-relaxed">
            Join thousands of users who have automated spending tracking, eliminated subscription waste, and achieved financial clarity with Finora.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/register" className="w-full sm:w-auto">
              <button className="finora-primary-btn h-13 px-9 rounded-full font-extrabold text-sm flex items-center justify-center gap-2 text-white w-full shadow-xl shadow-indigo-500/25">
                <span>Start Free</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </Link>

            <button
              onClick={onOpenDemo}
              className="h-13 px-8 rounded-full font-bold text-sm bg-white/10 hover:bg-white/20 border border-white/20 text-white backdrop-blur-md transition-all flex items-center justify-center gap-2 w-full sm:w-auto cursor-pointer"
            >
              <Calendar className="h-4 w-4 text-indigo-300" />
              <span>Book Demo</span>
            </button>
          </div>

          <p className="text-xs text-slate-400 font-medium pt-2">
            ✨ No credit card required • 14-day free trial • 2-minute setup
          </p>
        </div>

      </div>
    </section>
  )
}

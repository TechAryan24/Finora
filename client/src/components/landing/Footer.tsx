import { Link } from "react-router-dom"
import { Sparkles, ArrowRight, Wallet } from "lucide-react"

export function Footer() {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <footer className="w-full border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0B0F19] text-slate-600 dark:text-slate-400 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <img src="/finora-logo.png" alt="Finora Logo" className="w-9 h-9 object-contain drop-shadow-md" />
              <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
                Finora
              </span>
            </Link>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm">
              The AI-first personal finance platform engineered for total cashflow clarity, 90-day predictive forecasts, and automated wealth growth.
            </p>

            {/* Newsletter Input */}
            <div className="pt-2 max-w-xs space-y-2">
              <span className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider block">
                Subscribe to AI Wealth Insights
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  placeholder="enter your email..."
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#4F46E5]"
                />
                <button
                  aria-label="Subscribe to newsletter"
                  className="finora-primary-btn p-2 rounded-full font-bold text-xs shrink-0 cursor-pointer shadow-sm shadow-indigo-500/20"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Product Links */}
          <div className="space-y-3 text-xs">
            <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">Product</h4>
            <ul className="space-y-2 font-medium">
              <li><button onClick={() => scrollToSection("features")} className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer">AI Features</button></li>
              <li><button onClick={() => scrollToSection("copilot")} className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer">AI Copilot</button></li>
              <li><button onClick={() => scrollToSection("insights")} className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer">Insights</button></li>
              <li><button onClick={() => scrollToSection("pricing")} className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer">Pricing</button></li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="space-y-3 text-xs">
            <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">Company</h4>
            <ul className="space-y-2 font-medium">
              <li><Link to="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Careers</Link></li>
              <li><Link to="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Blog & News</Link></li>
              <li><Link to="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Press Kit</Link></li>
            </ul>
          </div>

          {/* Legal Links */}
          <div className="space-y-3 text-xs">
            <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">Legal & Trust</h4>
            <ul className="space-y-2 font-medium">
              <li><Link to="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link to="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">SOC2 Type II Report</Link></li>
            </ul>
          </div>

        </div>

        {/* Bottom Socials & Copyright */}
        <div className="pt-8 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} Finora Inc. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <a href="#" aria-label="X / Twitter" className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-[#4F46E5] hover:text-white transition-colors">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
            <a href="#" aria-label="Github" className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-[#4F46E5] hover:text-white transition-colors">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
            </a>
            <a href="#" aria-label="LinkedIn" className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-[#4F46E5] hover:text-white transition-colors">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
            </a>
          </div>
        </div>

      </div>
    </footer>
  )
}

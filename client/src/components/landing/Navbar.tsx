import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Sparkles, ArrowRight, Wallet } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { ThemeToggle } from "@/components/theme-toggle"

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true)
      } else {
        setScrolled(false)
      }
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 sm:pt-6 px-4 transition-all duration-300 pointer-events-none">
      <div
        className={`pointer-events-auto w-full max-w-5xl mx-auto rounded-full px-5 py-3 flex items-center justify-between transition-all duration-300 ${
          scrolled
            ? "bg-white/85 dark:bg-[#0B0F19]/85 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800/90 shadow-[0_8px_32px_rgba(0,0,0,0.06)]"
            : "bg-white/60 dark:bg-[#0B0F19]/60 backdrop-blur-md border border-white/60 dark:border-slate-800/60 shadow-[0_4px_20px_rgba(0,0,0,0.02)]"
        }`}
      >
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <img src="/finora-logo.png" alt="Finora Logo" className="w-9 h-9 object-contain group-hover:scale-105 transition-transform drop-shadow-md" />
          <div className="flex items-center gap-1">
            <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
              Finora
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] animate-pulse" />
          </div>
        </Link>

        {/* Floating Pill Center Navigation */}
        <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-600 dark:text-slate-400">
          <button
            onClick={() => scrollToSection("features")}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Features
          </button>
          <button
            onClick={() => scrollToSection("copilot")}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>AI Copilot</span>
            <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-full bg-indigo-100 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-400">NEW</span>
          </button>
          <button
            onClick={() => scrollToSection("insights")}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Insights
          </button>
          <button
            onClick={() => scrollToSection("pricing")}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Pricing
          </button>
        </nav>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-full font-bold text-xs bg-[#4F46E5] hover:bg-[#4338CA] text-white transition-all flex items-center gap-1.5 shadow-sm shadow-indigo-500/20"
            >
              <Wallet className="h-3.5 w-3.5 text-white" />
              <span>Dashboard</span>
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-full font-bold text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-800/60 transition-all hidden sm:block"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="finora-primary-btn px-4 sm:px-5 py-2 rounded-full font-bold text-xs flex items-center gap-1.5"
              >
                <span>Start Free</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

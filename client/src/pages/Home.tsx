import { useState } from "react"
import { Link } from "react-router-dom"
import { PageTransition } from "@/components/layout/PageTransition"
import { Navbar } from "@/components/landing/Navbar"
import { HeroSection } from "@/components/landing/HeroSection"
import { AICopilotSection } from "@/components/landing/AICopilotSection"
import { SmartFeaturesSection } from "@/components/landing/SmartFeaturesSection"
import { DashboardShowcase } from "@/components/landing/DashboardShowcase"
import { AIInsightsSection } from "@/components/landing/AIInsightsSection"
import { VoiceOCRSection } from "@/components/landing/VoiceOCRSection"
import { PricingSection } from "@/components/landing/PricingSection"
import { FAQSection } from "@/components/landing/FAQSection"
import { FinalCTA } from "@/components/landing/FinalCTA"
import { Footer } from "@/components/landing/Footer"
import { BackgroundBeams } from "@/components/ui/background-beams"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Play, Bot, ArrowRight } from "lucide-react"

export default function Home() {
  const [demoModalOpen, setDemoModalOpen] = useState(false)

  return (
    <PageTransition className="min-h-screen bg-[#FAFAFD] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-500/20 relative">
      
      {/* Background Beams with light and dark theme support */}
      <BackgroundBeams className="top-0 left-0 right-0 h-[1100px]" />

      {/* Floating Glass Pill Navigation Bar */}
      <Navbar />

      {/* Main Landing Sections */}
      <main className="relative z-10 overflow-hidden">
        {/* 1. Hero Section with AI Workspace */}
        <HeroSection />

        {/* 2. AI Copilot Advisor Section */}
        <AICopilotSection />

        {/* 3. 3x2 Smart Features Grid */}
        <SmartFeaturesSection />

        {/* 4. Interactive Dashboard Showcase */}
        <DashboardShowcase />

        {/* 5. Real-Time AI Insights Section */}
        <AIInsightsSection />

        {/* 7. Voice + OCR Capture Section */}
        <VoiceOCRSection />

        {/* 8. Transparent Pricing Section */}
        <PricingSection />

        {/* 11. FAQ Accordion Section */}
        <FAQSection />

        {/* 12. Final Call to Action Section */}
        <FinalCTA onOpenDemo={() => setDemoModalOpen(true)} />
      </main>

      {/* Footer */}
      <Footer />

      {/* WATCH DEMO INTERACTIVE MODAL */}
      <Dialog open={demoModalOpen} onOpenChange={setDemoModalOpen}>
        <DialogContent className="sm:max-w-2xl bg-white dark:bg-[#111726] border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#4F46E5] text-white flex items-center justify-center">
                <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
              </div>
              <span>Finora Platform Overview</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
              Discover how Finora's AI Copilot, 90-day predictive forecasts, and instant voice/OCR scanning revolutionize money management.
            </DialogDescription>
          </DialogHeader>

          <div className="my-4 aspect-video bg-slate-900 dark:bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center p-6 text-center text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-indigo-500/10 blur-3xl" />
            <div className="space-y-4 max-w-md relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-[#4F46E5] text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/20">
                <Bot className="h-7 w-7" />
              </div>
              <h4 className="text-xl font-black">Autonomous Financial Copilot</h4>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Finora tracks transactions in real time, auto-cancels unneeded subscription price hikes, and predicts cashflow up to 90 days out.
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <Link to="/register" onClick={() => setDemoModalOpen(false)}>
                  <button className="finora-primary-btn px-6 py-2.5 rounded-full font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-500/25">
                    <span>Start Free Trial</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </PageTransition>
  )
}

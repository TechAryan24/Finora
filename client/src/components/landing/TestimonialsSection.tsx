import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react"

const TESTIMONIALS = [
  {
    id: 1,
    name: "Elena Rostova",
    role: "Founder & CEO, TechVentures",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    quote: "Finora completely transformed how I manage personal and business cash flow. The 90-day AI forecast warned me of a tax payment shortfall 2 months before it was due. Absolutely indispensable.",
    rating: 5,
    highlight: "Saved $12,400 in year 1"
  },
  {
    id: 2,
    name: "Marcus Vance",
    role: "Senior Software Engineer, Vercel",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    quote: "The voice entry feature is black magic. I just speak what I bought while walking out of a restaurant, and Finora tags the category and logs it in under 1 second. Cleanest UX in fintech.",
    rating: 5,
    highlight: "100% Automated Logging"
  },
  {
    id: 3,
    name: "Sophia Chen",
    role: "Product Designer, Stripe",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    quote: "Apple-level minimalism paired with Linear-speed performance. Finora doesn’t just show charts; its AI Copilot gives actionable advice on subscription leaks and savings targets.",
    rating: 5,
    highlight: "Top AI Copilot Experience"
  }
]

export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0)

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length)
  }

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
  }

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-[#4F46E5] dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
          <span>USER STORIES</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Loved by Founders, Engineers & Investors
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg font-normal">
          See how thousands of users rely on Finora's AI Copilot for financial clarity.
        </p>
      </div>

      {/* Testimonials Carousel Display */}
      <div className="max-w-4xl mx-auto relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={TESTIMONIALS[activeIndex].id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4 }}
            className="finora-glass-card rounded-[32px] p-8 sm:p-12 border border-slate-200/90 dark:border-slate-800/90 shadow-2xl relative overflow-hidden bg-white dark:bg-[#111726]"
          >
            <Quote className="h-16 w-16 text-indigo-500/15 dark:text-indigo-400/10 absolute top-6 right-8 pointer-events-none" />

            <div className="flex items-center gap-1 mb-6">
              {[...Array(TESTIMONIALS[activeIndex].rating)].map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-[#4F46E5] text-[#4F46E5]" />
              ))}
            </div>

            <blockquote className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-relaxed mb-8 relative z-10">
              "{TESTIMONIALS[activeIndex].quote}"
            </blockquote>

            <div className="flex items-center justify-between flex-wrap gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4">
                <img
                  src={TESTIMONIALS[activeIndex].avatar}
                  alt={TESTIMONIALS[activeIndex].name}
                  className="w-13 h-13 rounded-full object-cover border-2 border-[#4F46E5] shadow-md"
                />
                <div>
                  <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                    {TESTIMONIALS[activeIndex].name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {TESTIMONIALS[activeIndex].role}
                  </p>
                </div>
              </div>

              <span className="text-xs font-extrabold px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-300">
                {TESTIMONIALS[activeIndex].highlight}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Carousel Controls */}
        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            onClick={handlePrev}
            aria-label="Previous testimonial"
            className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer shadow-sm"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          
          <div className="flex items-center gap-2">
            {TESTIMONIALS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                  activeIndex === idx ? "w-8 bg-[#4F46E5]" : "bg-slate-300 dark:bg-slate-700"
                }`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            aria-label="Next testimonial"
            className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer shadow-sm"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

    </section>
  )
}

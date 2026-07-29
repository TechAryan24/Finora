import { useState } from "react"
import { motion } from "framer-motion"
import { Mic, CheckCircle2, Camera, Sparkles, MapPin, Calendar, Tag, DollarSign } from "lucide-react"

export function VoiceOCRSection() {
  const [voiceActive, setVoiceActive] = useState(false)

  const handleSimulateVoice = () => {
    setVoiceActive(true)
    setTimeout(() => setVoiceActive(false), 4000)
  }

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-[#4F46E5] dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
          <span>ZERO-FRICTION INPUT</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Instant OCR Camera & Voice Capture
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg font-normal">
          Log cash transactions or paper receipts in under 2 seconds without typing a single digit.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        
        {/* LEFT: OCR RECEIPT SCANNER DEMO */}
        <div className="finora-glass-card rounded-[32px] p-7 border border-slate-200/90 dark:border-slate-800/90 shadow-xl flex flex-col justify-between relative overflow-hidden bg-white dark:bg-[#111726]">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center font-bold shadow-md shadow-indigo-500/20">
                  <Camera className="h-4 w-4" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">OCR Receipt Scanner</h3>
              </div>
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-[#4F46E5] dark:text-indigo-300">
                Vision Neural Model
              </span>
            </div>

            {/* Mobile Scan Mockup View */}
            <div className="relative mx-auto w-full max-w-sm rounded-2xl bg-slate-900 dark:bg-slate-950 p-4 text-white overflow-hidden shadow-2xl">
              
              {/* Laser Scanning Animation Beam */}
              <motion.div
                animate={{ y: [0, 180, 0] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
                className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#4F46E5] to-transparent shadow-[0_0_15px_#4F46E5] z-20 pointer-events-none"
              />

              {/* Receipt Visual */}
              <div className="bg-white text-slate-900 p-4 rounded-xl space-y-3 font-mono text-xs shadow-inner">
                <div className="text-center border-b border-dashed border-slate-300 pb-2">
                  <p className="font-bold text-sm">STARBUCKS COFFEE</p>
                  <p className="text-[10px] text-slate-500">Store #10482 • Market St.</p>
                </div>
                <div className="space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>1x Iced Caramel Macchiato</span>
                    <span>$6.45</span>
                  </div>
                  <div className="flex justify-between">
                    <span>1x Avocado Toast</span>
                    <span>$12.50</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Sales Tax (8.5%)</span>
                    <span>$1.05</span>
                  </div>
                </div>
                <div className="border-t border-dashed border-slate-300 pt-2 flex justify-between font-bold text-sm">
                  <span>TOTAL AMOUNT</span>
                  <span className="bg-indigo-100 text-[#4F46E5] px-1.5 rounded">$20.00</span>
                </div>
              </div>

              {/* Auto Extracted Result Banner */}
              <div className="mt-3 p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs flex items-center justify-between text-indigo-300 font-semibold">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" /> 100% Extracted
                </span>
                <span className="text-white text-[10px]">Merchant, Tax & Line Items</span>
              </div>

            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            Point your smartphone camera. Finora automatically parses line items and receipts directly into your database.
          </div>
        </div>

        {/* RIGHT: VOICE TRANSACTION ENTRY DEMO */}
        <div className="finora-glass-card rounded-[32px] p-7 border border-slate-200/90 dark:border-slate-800/90 shadow-xl flex flex-col justify-between relative overflow-hidden bg-white dark:bg-[#111726]">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center font-bold shadow-md shadow-indigo-500/20">
                  <Mic className="h-4 w-4" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Voice Transaction Entry</h3>
              </div>
              <button
                onClick={handleSimulateVoice}
                className="text-xs font-extrabold px-3.5 py-1.5 rounded-full bg-[#4F46E5] text-white hover:bg-[#4338CA] transition-all cursor-pointer shadow-sm flex items-center gap-1.5"
              >
                <Sparkles className="h-3.5 w-3.5 fill-current" />
                <span>{voiceActive ? "Listening..." : "Test Voice Input"}</span>
              </button>
            </div>

            {/* Voice Input Box */}
            <div className="p-4 rounded-2xl bg-slate-900 dark:bg-slate-950 text-white mb-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                  Speech-to-Text Input
                </span>
                <div className="flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${voiceActive ? "bg-emerald-400 animate-ping" : "bg-slate-600"}`} />
                  <span className="text-[10px] text-slate-400 font-medium">Whisper AI v3</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-800 border border-slate-700 text-sm font-semibold text-indigo-300">
                "I spent $20 on Starbucks for coffee with Alex."
              </div>
            </div>

            {/* Automatically Structured Result Payload */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-900 dark:text-white block uppercase tracking-wider">
                Automated Transaction Payload:
              </span>
              
              <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
                  <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Amount</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">$20.00</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
                  <Tag className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Category</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">Food & Dining</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-slate-600 dark:text-slate-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Date & Time</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">Today • 09:42 AM</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-rose-500 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Merchant</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">Starbucks</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            Everything filled automatically without opening spreadsheets or typing amounts manually.
          </div>
        </div>

      </div>
    </section>
  )
}

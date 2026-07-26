import { useState, useRef } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Upload,
  Sparkles,
  CheckCircle2,
  Receipt,
  RotateCcw,
  Plus,
  Trash2,
  Store,
  Calendar,
  CreditCard,
  Tag,
  AlertTriangle,
  ShieldCheck,
  Loader2,
  Star,
  TrendingUp,
  Lightbulb,
  ImageOff,
  Zap,
  Info,
  Mic,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useCurrency } from "@/context/CurrencyContext"
import { useToast } from "@/hooks/use-toast"
import { receiptService } from "@/services/receiptService"
import { transactionService } from "@/services/transactionService"
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition"

import type {
  DuplicateCheckResult,
  ScanReceiptResponse,
  PerFieldConfidence,
  FieldScore,
} from "@/services/receiptService"

// ─── Local Types ────────────────────────────────────────────────────────────

interface ExtractedLineItem {
  name:  string
  qty:   number
  price: number
}

interface ScanReceiptModalProps {
  open:         boolean
  onOpenChange: (open: boolean) => void
  onSaveSuccess?: (feedbackData?: any) => void
}

// ─── Constants ───────────────────────────────────────────────────────────────

const CATEGORIES = [
  "Groceries", "Food & Dining", "Shopping", "Transportation",
  "Bills & Utilities", "Healthcare", "Entertainment",
  "Travel", "Education", "Salary", "Investment", "Other"
]

const SCAN_STEPS = [
  "Preprocessing & analyzing image quality...",
  "Extracting raw text with Gemini Vision AI...",
  "Parsing receipt structure & merchant intelligence...",
  "Validating & normalizing extracted data...",
  "Predicting category · Fingerprint dedup · Account recommendation...",
]

// ─── Sub-components ──────────────────────────────────────────────────────────

/** Colored confidence badge shown next to field labels */
function ConfidenceBadge({ field }: { field?: FieldScore }) {
  if (!field) return null
  return (
    <span className={`inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1.5 ${
      field.isLow
        ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
        : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
    }`}>
      {field.score}%
    </span>
  )
}

/** Per-field confidence bar row */
function ConfidenceRow({ label, field }: { label: string; field?: FieldScore }) {
  if (!field) return null
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[11px] text-muted-foreground w-24 shrink-0">{label}</span>
      <div className="flex-1 bg-muted rounded-full h-1.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            field.isLow ? "bg-amber-500" : "bg-emerald-500"
          }`}
          style={{ width: `${field.score}%` }}
        />
      </div>
      <span className={`text-[11px] font-bold w-8 text-right ${
        field.isLow ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"
      }`}>{field.score}%</span>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function ScanReceiptModal({ open, onOpenChange, onSaveSuccess }: ScanReceiptModalProps) {
  const { format } = useCurrency()
  const { toast }  = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // ── State ──────────────────────────────────────────────────────────────────
  type ScanState = "idle" | "scanning" | "verified" | "confirmed"
  const [scanState, setScanState]         = useState<ScanState>("idle")
  const [scanProgress, setScanProgress]   = useState(0)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [previewImage, setPreviewImage]   = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting]   = useState(false)

  // Quality
  const [qualityWarnings, setQualityWarnings] = useState<string[]>([])
  const [qualityScore, setQualityScore]       = useState(100)

  // Extracted form fields
  const [merchant, setMerchant]   = useState("")
  const [category, setCategory]   = useState("Other")
  const [accountId, setAccountId] = useState("")
  const [accountRecommendationReason, setAccountRecommendationReason] = useState("")
  const [userAccounts, setUserAccounts] = useState<
    Array<{ id: string; name: string; type: string; currentBalance: number }>
  >([])
  const [date, setDate]     = useState("")
  const [items, setItems]   = useState<ExtractedLineItem[]>([])
  const [tax, setTax]       = useState("0.00")
  const [tip, setTip]       = useState("0.00")
  const [total, setTotal]   = useState("0.00")
  const [currency, setCurrency] = useState("₹")
  const [paymentMethod, setPaymentMethod] = useState("Unknown")

  // AI intelligence
  const [confidenceScore, setConfidenceScore]   = useState(0)
  const [fieldConfidence, setFieldConfidence]   = useState<PerFieldConfidence | null>(null)
  const [duplicateCheck, setDuplicateCheck]     = useState<DuplicateCheckResult>({ isDuplicate: false, confidence: 0 })
  const [isRecurring, setIsRecurring]           = useState(false)
  const [visitCount, setVisitCount]             = useState(0)

  // Confirmed state
  const [receiptInsights, setReceiptInsights]   = useState<string[]>([])
  const [confirmedFeedback, setConfirmedFeedback] = useState<any>(null)
  const [isVoiceParsing, setIsVoiceParsing]     = useState(false)

  // Track original AI suggestions for learning corrections
  const [originalCategory, setOriginalCategory] = useState("")

  const handleVoiceTranscript = async (text: string) => {
    try {
      setIsVoiceParsing(true)
      const parsed = await transactionService.parseVoiceTransaction(text)
      if (parsed) {
        if (parsed.merchant) setMerchant(parsed.merchant)
        if (parsed.category) {
          setCategory(parsed.category)
          setOriginalCategory(parsed.category)
        }
        if (parsed.amount > 0) setTotal(parsed.amount.toFixed(2))
        if (parsed.description) {
          setItems([{ name: parsed.description, qty: 1, price: parsed.amount || 0 }])
        }
        if (parsed.paymentMethod) setPaymentMethod(parsed.paymentMethod)
        setDate(new Date().toISOString().split("T")[0])
        setConfidenceScore(98)
        setScanState("verified")
        toast({
          title: "Voice Receipt Extracted",
          description: `Extracted details for "${text}" using Gemini AI.`,
        })
      }
    } catch (err: any) {
      toast({
        title: "Voice Parse Failed",
        description: "Could not parse voice input. Please try again or upload receipt image.",
        variant: "destructive",
      })
    } finally {
      setIsVoiceParsing(false)
    }
  }

  const { isListening, startListening, stopListening } = useVoiceRecognition({
    onTranscript: handleVoiceTranscript,
    onError: (err) => toast({ title: "Voice Error", description: err, variant: "destructive" }),
  })


  // ── Core OCR Flow ──────────────────────────────────────────────────────────

  const processOCRScan = async (base64Image: string, mimeType: string) => {
    setPreviewImage(base64Image)
    setScanState("scanning")
    setScanProgress(10)
    setCurrentStepIndex(0)
    setQualityWarnings([])

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        const next = prev + 12
        if      (next < 25)  setCurrentStepIndex(0)
        else if (next < 45)  setCurrentStepIndex(1)
        else if (next < 65)  setCurrentStepIndex(2)
        else if (next < 82)  setCurrentStepIndex(3)
        else                  setCurrentStepIndex(4)
        return next >= 90 ? 90 : next
      })
    }, 150)

    try {
      const result: ScanReceiptResponse = await receiptService.scanReceipt(base64Image, mimeType)
      clearInterval(interval)
      setScanProgress(100)

      // Populate form
      setMerchant(result.normalizedMerchant || result.merchant || "")
      setCategory(result.suggestedCategory || "Other")
      setOriginalCategory(result.suggestedCategory || "Other")
      setDate(result.date || new Date().toISOString().split("T")[0])
      setItems(result.items || [])
      setTax(result.tax?.toFixed(2) ?? "0.00")
      setTip(result.tip?.toFixed(2) ?? "0.00")
      setTotal(result.total?.toFixed(2) ?? "0.00")
      setCurrency(result.currency || "₹")
      setPaymentMethod(result.paymentMethod || "Unknown")

      // AI intelligence
      setConfidenceScore(typeof result.confidenceScore === "number" ? result.confidenceScore : 0)
      setFieldConfidence(result.fieldConfidence || null)
      setDuplicateCheck(result.duplicateCheck || { isDuplicate: false, confidence: 0 })
      setQualityWarnings(result.qualityWarnings || [])
      setQualityScore(result.qualityScore ?? 100)
      setIsRecurring(result.merchantProfile?.isRecurring ?? false)
      setVisitCount(result.merchantProfile?.visitCount ?? 0)
      setAccountRecommendationReason(result.accountRecommendationReason || "")

      // Accounts — use recommended account as default
      if (result.userAccounts && result.userAccounts.length > 0) {
        setUserAccounts(result.userAccounts)
        setAccountId(result.recommendedAccountId || result.userAccounts[0].id)
      }

      setScanState("verified")
    } catch (err: any) {
      clearInterval(interval)
      console.error("[ScanReceiptModal] OCR pipeline error:", err)

      // Handle quality-block (422 with qualityWarnings)
      const qualityWarningsFromServer = err.response?.data?.qualityWarnings
      if (qualityWarningsFromServer?.length > 0) {
        setQualityWarnings(qualityWarningsFromServer)
        setQualityScore(err.response?.data?.qualityScore ?? 0)
      }

      setScanState("idle")
      toast({
        title:       "Receipt Scan Failed",
        description: err.response?.data?.message || err.message || "Failed to scan receipt. Please ensure the image is clear and try again.",
        variant:     "destructive",
      })
    }
  }

  // ── File Handlers ──────────────────────────────────────────────────────────

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => processOCRScan(reader.result as string, file.type || "image/jpeg")
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => processOCRScan(reader.result as string, file.type || "image/jpeg")
      reader.readAsDataURL(file)
    }
  }

  // ── Item Editing ───────────────────────────────────────────────────────────

  const handleItemChange = (index: number, field: keyof ExtractedLineItem, value: string | number) => {
    const updated = [...items]
    updated[index] = { ...updated[index], [field]: value }
    setItems(updated)
    recalculateTotals(updated, parseFloat(tax) || 0, parseFloat(tip) || 0)
  }

  const addItem = () => {
    const newItem: ExtractedLineItem = { name: "New Item", qty: 1, price: 0 }
    const updated = [...items, newItem]
    setItems(updated)
    recalculateTotals(updated, parseFloat(tax) || 0, parseFloat(tip) || 0)
  }

  const removeItem = (index: number) => {
    const updated = items.filter((_, i) => i !== index)
    setItems(updated)
    recalculateTotals(updated, parseFloat(tax) || 0, parseFloat(tip) || 0)
  }

  const recalculateTotals = (currentItems: ExtractedLineItem[], taxAmt: number, tipAmt: number) => {
    const sub = currentItems.reduce((acc, item) => acc + item.qty * item.price, 0)
    setTotal((sub + taxAmt + tipAmt).toFixed(2))
  }

  // ── Save / Confirm ─────────────────────────────────────────────────────────

  const handleSave = async () => {
    try {
      setIsSubmitting(true)

      // Detect user corrections for continuous learning
      const categoryChanged     = category !== originalCategory
      const paymentMethodChanged = false // paymentMethod wasn't AI-suggested separately
      const accountChanged      = false  // user may have changed this

      const res = await receiptService.confirmReceipt({
        accountId:    accountId || undefined,
        merchant,
        amount:       parseFloat(total) || 0,
        category,
        date:         date || new Date().toISOString().split("T")[0],
        paymentMethod,
        currency,
        items,
        corrections: {
          categoryChanged,
          paymentMethodChanged,
          accountChanged,
          originalCategory,
        },
      })

      setReceiptInsights(res.receiptInsights || [])
      setConfirmedFeedback(res.aiFeedback)
      setScanState("confirmed")

      if (onSaveSuccess) {
        onSaveSuccess({ aiFeedback: res.aiFeedback, refreshedInsights: res.refreshedInsights })
      }
    } catch (err: any) {
      toast({
        title:       "Error Saving Receipt",
        description: err.response?.data?.message || err.message || "Failed to confirm receipt transaction.",
        variant:     "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Reset ──────────────────────────────────────────────────────────────────

  const resetModal = () => {
    setScanState("idle")
    setScanProgress(0)
    setPreviewImage(null)
    setDuplicateCheck({ isDuplicate: false, confidence: 0 })
    setQualityWarnings([])
    setFieldConfidence(null)
    setReceiptInsights([])
    setConfirmedFeedback(null)
    setIsRecurring(false)
    setVisitCount(0)
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <Dialog open={open} onOpenChange={(val) => { if (!val) resetModal(); onOpenChange(val) }}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 bg-background border-border shadow-2xl">

        <DialogHeader className="pb-2">
          <div className="flex items-center gap-2 text-primary font-semibold text-xs tracking-wider uppercase">
            <Sparkles className="h-4 w-4 text-primary animate-pulse" />
            Gemini AI Receipt Intelligence Engine
          </div>
          <DialogTitle className="text-2xl font-bold tracking-tight flex items-center justify-between">
            <span>
              {scanState === "confirmed" ? "Receipt Processed ✅" : "Scan & Auto-Extract Receipt"}
            </span>
            {scanState === "verified" && (
              <div className="flex items-center gap-2">
                {isRecurring && (
                  <Badge variant="outline" className="gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border-yellow-500/30 bg-yellow-500/10 text-yellow-600">
                    <Star className="h-3 w-3" /> Frequent
                  </Badge>
                )}
                <Badge variant="outline" className="gap-1 font-semibold px-3 py-1 rounded-full text-xs border-emerald-500/30 bg-emerald-500/10 text-emerald-600">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Gemini Vision &bull; {confidenceScore}%
                </Badge>
              </div>
            )}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Upload any paper or digital receipt (JPG, PNG, WEBP, PDF) — merchant, items, and category are auto-detected.
          </DialogDescription>
        </DialogHeader>

        {/* ── STEP 1: IDLE / UPLOAD ─────────────────────────────────────── */}
        {scanState === "idle" && (
          <div className="space-y-4 py-4">

            {/* Quality warning from previous failed scan */}
            {qualityWarnings.length > 0 && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <ImageOff className="h-4 w-4 shrink-0" />
                  <p className="text-xs font-bold">Image Quality Issues Detected</p>
                </div>
                {qualityWarnings.map((w, i) => (
                  <p key={i} className="text-xs text-amber-700 dark:text-amber-300 pl-6">• {w}</p>
                ))}
              </div>
            )}

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-primary/30 dark:border-primary/20 hover:border-primary/60 dark:hover:border-primary/50 bg-primary/5 dark:bg-primary/5 rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-200 group flex flex-col items-center justify-center gap-4"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="hidden"
                onChange={handleFileUpload}
              />
              <div className="p-4 rounded-full bg-primary/10 text-primary group-hover:scale-110 transition-transform duration-200">
                <Upload className="h-8 w-8" />
              </div>
              <div className="space-y-1.5">
                <p className="text-base font-bold text-foreground">
                  Click to upload or drag &amp; drop
                </p>
                <p className="text-xs text-muted-foreground">
                  Supports JPG, PNG, WEBP, or PDF · Max 10MB
                </p>
                <div className="flex items-center justify-center gap-4 pt-2">
                  {["✓ Auto merchant detection", "✓ Duplicate check", "✓ Smart account selection"].map((tip) => (
                    <span key={tip} className="text-[10px] text-muted-foreground font-medium">{tip}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Voice Dictation Alternative */}
            <div className="flex flex-col items-center justify-center pt-2">
              <div className="relative flex items-center justify-center my-2 w-full">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border/40" /></div>
                <div className="relative px-3 bg-background text-[11px] font-bold text-muted-foreground uppercase tracking-wider">or dictate verbally</div>
              </div>

              <Button
                type="button"
                variant={isListening ? "destructive" : "outline"}
                onClick={isListening ? stopListening : startListening}
                className={`rounded-2xl font-bold h-12 px-6 gap-2.5 text-xs transition-all border-border/60 ${
                  isListening ? "animate-pulse" : "hover:bg-primary/10 hover:border-primary/30"
                }`}
              >
                <Mic className={`h-4 w-4 ${isListening ? "animate-bounce text-destructive-foreground" : "text-primary"}`} />
                <span>{isListening ? "Listening... Speak receipt details" : "Dictate Receipt via Voice Mic"}</span>
              </Button>

              {isVoiceParsing && (
                <div className="mt-2 text-xs font-semibold text-purple-600 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 animate-spin text-purple-500" />
                  <span>Gemini AI is parsing your voice prompt...</span>
                </div>
              )}
            </div>
          </div>
        )}


        {/* ── STEP 2: SCANNING / OCR IN PROGRESS ───────────────────────── */}
        {scanState === "scanning" && (
          <div className="py-12 px-6 flex flex-col items-center justify-center space-y-6 text-center">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                className="absolute inset-0 rounded-full border-4 border-primary/20 border-t-primary"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                className="absolute inset-2 rounded-full border-2 border-primary/10 border-b-primary/40"
              />
              <div className="p-3 rounded-full bg-primary/10 text-primary">
                <Sparkles className="h-7 w-7 animate-pulse" />
              </div>
            </div>

            <div className="space-y-2 max-w-sm">
              <h3 className="text-lg font-bold text-foreground">AI Receipt Intelligence Engine</h3>
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentStepIndex}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="text-xs font-semibold text-primary"
                >
                  {SCAN_STEPS[currentStepIndex]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Multi-segment progress bar */}
            <div className="w-full max-w-md space-y-1.5">
              <div className="bg-muted rounded-full h-2 overflow-hidden">
                <motion.div
                  className="bg-gradient-to-r from-primary to-primary/70 h-full rounded-full"
                  style={{ width: `${scanProgress}%` }}
                  transition={{ ease: "easeInOut", duration: 0.3 }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-muted-foreground">
                {SCAN_STEPS.map((_, i) => (
                  <div key={i} className={`w-2 h-2 rounded-full ${i <= currentStepIndex ? "bg-primary" : "bg-muted-foreground/30"}`} />
                ))}
              </div>
            </div>

            {previewImage && (
              <div className="w-24 h-32 rounded-xl overflow-hidden border border-border/60 opacity-60">
                <img src={previewImage} alt="Scanning" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        )}

        {/* ── STEP 3: VERIFIED / EDITABLE REVIEW SCREEN ────────────────── */}
        {scanState === "verified" && (
          <div className="space-y-5 py-2">

            {/* Quality warnings (non-blocking) */}
            {qualityWarnings.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-500/8 border border-amber-500/25 flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-amber-700 dark:text-amber-300">Image quality note</p>
                  {qualityWarnings.map((w, i) => (
                    <p key={i} className="text-[11px] text-amber-600 dark:text-amber-400">{w}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Duplicate detection banner */}
            {duplicateCheck.isDuplicate && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-amber-800 dark:text-amber-300">
                    ⚠️ Duplicate Receipt Detected
                    {duplicateCheck.duplicateMethod === "fingerprint" && (
                      <span className="ml-2 text-[10px] font-normal bg-amber-500/20 px-1.5 py-0.5 rounded-full">exact fingerprint match</span>
                    )}
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">{duplicateCheck.reason}</p>
                  <p className="text-[11px] text-amber-600 dark:text-amber-500">You can still proceed to save if this is intentional.</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">

              {/* Left Column: Receipt Image + Confidence Panel */}
              <div className="md:col-span-5 space-y-3">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Uploaded Receipt
                </Label>

                <div className="relative rounded-2xl overflow-hidden border border-border/80 bg-muted/40 p-2 aspect-[3/4] flex items-center justify-center">
                  {previewImage ? (
                    <img src={previewImage} alt="Receipt Preview" className="w-full h-full object-contain rounded-xl" />
                  ) : (
                    <div className="text-center p-6 space-y-2 text-muted-foreground">
                      <Receipt className="h-10 w-10 mx-auto text-primary/60" />
                      <p className="text-xs font-semibold">Gemini Vision Processed</p>
                    </div>
                  )}
                  {/* Quality score badge */}
                  {qualityScore > 0 && (
                    <div className={`absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      qualityScore >= 80 ? "bg-emerald-500/90 text-white" :
                      qualityScore >= 50 ? "bg-amber-500/90 text-white" :
                      "bg-red-500/90 text-white"
                    }`}>
                      Quality {qualityScore}%
                    </div>
                  )}
                  {isRecurring && (
                    <div className="absolute top-3 left-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-yellow-500/90 text-white flex items-center gap-1">
                      <Star className="h-2.5 w-2.5" />
                      {visitCount > 1 ? `Visit #${visitCount + 1}` : "New Merchant"}
                    </div>
                  )}
                </div>

                {/* Per-field confidence panel */}
                {fieldConfidence && (
                  <div className="rounded-xl border border-border/60 bg-muted/20 p-3 space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      <Zap className="h-3 w-3" /> AI Confidence Breakdown
                    </div>
                    <ConfidenceRow label="Merchant"  field={fieldConfidence.merchant} />
                    <ConfidenceRow label="Date"      field={fieldConfidence.date} />
                    <ConfidenceRow label="Items"     field={fieldConfidence.items} />
                    <ConfidenceRow label="Subtotal"  field={fieldConfidence.subtotal} />
                    <ConfidenceRow label="Tax"       field={fieldConfidence.tax} />
                    <ConfidenceRow label="Total"     field={fieldConfidence.total} />
                    <ConfidenceRow label="Payment"   field={fieldConfidence.paymentMethod} />
                    <ConfidenceRow label="Category"  field={fieldConfidence.category} />
                    {Object.values(fieldConfidence).some((f: FieldScore) => f.isLow) && (
                      <p className="text-[10px] text-amber-600 dark:text-amber-400 pt-1">
                        ⚡ Amber fields may need manual correction.
                      </p>
                    )}
                  </div>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetModal}
                  className="w-full rounded-xl text-xs font-semibold gap-2 border-border/80"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Scan Different Receipt
                </Button>
              </div>

              {/* Right Column: Editable Form Fields */}
              <div className="md:col-span-7 space-y-4">

                {/* Account recommendation hint */}
                {accountRecommendationReason && accountRecommendationReason !== "Default account" && (
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground bg-primary/5 border border-primary/15 rounded-xl px-3 py-2">
                    <Info className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>Account auto-selected: <strong>{accountRecommendationReason}</strong></span>
                  </div>
                )}

                {/* Merchant Name */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-foreground flex items-center gap-1">
                    <Store className="h-3.5 w-3.5 text-primary" />
                    Merchant / Store Name
                    <ConfidenceBadge field={fieldConfidence?.merchant} />
                  </Label>
                  <Input
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                    placeholder="e.g. DMart, Starbucks, KFC"
                    className={`rounded-xl font-semibold text-sm ${fieldConfidence?.merchant?.isLow ? "border-amber-400/60 focus-visible:ring-amber-400/50" : ""}`}
                  />
                </div>

                {/* Category & Date */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-foreground flex items-center gap-1">
                      <Tag className="h-3.5 w-3.5 text-primary" />
                      Category
                      <ConfidenceBadge field={fieldConfidence?.category} />
                    </Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className={`rounded-xl font-semibold text-xs ${fieldConfidence?.category?.isLow ? "border-amber-400/60" : ""}`}>
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-foreground flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-primary" />
                      Date
                      <ConfidenceBadge field={fieldConfidence?.date} />
                    </Label>
                    <Input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={`rounded-xl font-semibold text-xs ${fieldConfidence?.date?.isLow ? "border-amber-400/60" : ""}`}
                    />
                  </div>
                </div>

                {/* Account Picker */}
                {userAccounts.length > 0 && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <CreditCard className="h-3.5 w-3.5 text-primary" />
                      Log to Financial Account
                    </Label>
                    <Select value={accountId} onValueChange={setAccountId}>
                      <SelectTrigger className="rounded-xl font-semibold text-xs">
                        <SelectValue placeholder="Select Account" />
                      </SelectTrigger>
                      <SelectContent>
                        {userAccounts.map((acc) => (
                          <SelectItem key={acc.id} value={acc.id}>
                            {acc.name} ({acc.type}) — {format(acc.currentBalance)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Line Items */}
                <div className="space-y-2 pt-2 border-t border-border/40">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                      Line Items ({items.length})
                      <ConfidenceBadge field={fieldConfidence?.items} />
                    </Label>
                    <Button type="button" variant="ghost" size="sm" onClick={addItem}
                      className="h-7 text-xs text-primary font-bold gap-1 px-2">
                      <Plus className="h-3.5 w-3.5" /> Add Item
                    </Button>
                  </div>

                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {items.length === 0 && (
                      <p className="text-[11px] text-muted-foreground py-2 text-center">
                        No items extracted — add manually or re-scan.
                      </p>
                    )}
                    {items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-muted/40 p-2 rounded-xl border border-border/40">
                        <Input
                          value={item.name}
                          onChange={(e) => handleItemChange(idx, "name", e.target.value)}
                          placeholder="Item name"
                          className="h-8 text-xs font-semibold rounded-lg flex-1"
                        />
                        <Input
                          type="number"
                          value={item.qty}
                          onChange={(e) => handleItemChange(idx, "qty", parseInt(e.target.value) || 1)}
                          className="h-8 w-14 text-xs font-semibold rounded-lg text-center"
                        />
                        <Input
                          type="number"
                          value={item.price}
                          onChange={(e) => handleItemChange(idx, "price", parseFloat(e.target.value) || 0)}
                          className="h-8 w-20 text-xs font-semibold rounded-lg text-right"
                        />
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(idx)}
                          className="h-8 w-8 text-destructive hover:bg-destructive/10 shrink-0 rounded-lg">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tax & Total */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border/40">
                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                      Tax Amount
                      <ConfidenceBadge field={fieldConfidence?.tax} />
                    </Label>
                    <Input
                      type="number"
                      value={tax}
                      onChange={(e) => {
                        setTax(e.target.value)
                        recalculateTotals(items, parseFloat(e.target.value) || 0, parseFloat(tip) || 0)
                      }}
                      className={`rounded-xl font-semibold text-xs ${fieldConfidence?.tax?.isLow ? "border-amber-400/60" : ""}`}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-foreground flex items-center gap-1">
                      Total Amount
                      <ConfidenceBadge field={fieldConfidence?.total} />
                    </Label>
                    <Input
                      type="number"
                      value={total}
                      onChange={(e) => setTotal(e.target.value)}
                      className={`rounded-xl font-extrabold text-sm border-primary/50 text-primary ${fieldConfidence?.total?.isLow ? "border-amber-400/60" : ""}`}
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
              <Button variant="outline" onClick={() => onOpenChange(false)}
                className="rounded-xl font-bold text-xs h-11 px-5 border-border/80">
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isSubmitting}
                className="rounded-xl font-bold bg-primary text-primary-foreground text-xs h-11 px-6 shadow-md hover:shadow-lg transition-all gap-2">
                {isSubmitting ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /><span>Processing...</span></>
                ) : (
                  <><CheckCircle2 className="h-4 w-4" /><span>Confirm &amp; Ingest Transaction</span></>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* ── STEP 4: CONFIRMED / INSIGHTS ──────────────────────────────── */}
        {scanState === "confirmed" && (
          <div className="py-6 space-y-6">
            {/* Success header */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center text-center gap-3"
            >
              <div className="p-4 rounded-full bg-emerald-500/15 text-emerald-600">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">Transaction Saved!</h3>
                {confirmedFeedback?.headline && (
                  <p className="text-sm text-muted-foreground mt-1">{confirmedFeedback.headline}</p>
                )}
              </div>
            </motion.div>

            {/* AI Insights */}
            {receiptInsights.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="rounded-2xl border border-primary/20 bg-primary/5 p-4 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
                  <Lightbulb className="h-4 w-4" />
                  AI Financial Insights
                </div>
                {receiptInsights.map((insight, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="flex items-start gap-2.5"
                  >
                    <TrendingUp className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <p className="text-sm text-foreground/80">{insight}</p>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* AI Commentary */}
            {confirmedFeedback?.aiCommentary && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="rounded-xl bg-muted/40 border border-border/50 px-4 py-3 text-sm text-muted-foreground"
              >
                {confirmedFeedback.aiCommentary}
              </motion.div>
            )}

            <div className="flex gap-3 pt-2">
              <Button onClick={resetModal} variant="outline"
                className="flex-1 rounded-xl font-bold text-xs h-11 gap-2">
                <RotateCcw className="h-4 w-4" /> Scan Another
              </Button>
              <Button onClick={() => { resetModal(); onOpenChange(false) }}
                className="flex-1 rounded-xl font-bold text-xs h-11 bg-primary text-primary-foreground gap-2">
                <CheckCircle2 className="h-4 w-4" /> Done
              </Button>
            </div>
          </div>
        )}

      </DialogContent>
    </Dialog>
  )
}

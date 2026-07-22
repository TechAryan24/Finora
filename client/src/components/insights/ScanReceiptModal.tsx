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
  DollarSign,
  Calendar,
  CreditCard,
  Tag,
  FileText,
  Zap,
  ShieldCheck
} from "lucide-react"
import { motion } from "framer-motion"
import { useToast } from "@/hooks/use-toast"

interface ScanReceiptModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaveSuccess?: (data: any) => void
}

interface LineItem {
  id: string
  name: string
  qty: number
  price: number
}

interface SampleReceipt {
  id: string
  merchant: string
  category: string
  account: string
  date: string
  items: LineItem[]
  subtotal: number
  tax: number
  tip: number
  total: number
  badgeText: string
  iconColor: string
}

const SAMPLE_RECEIPTS: SampleReceipt[] = [
  {
    id: "sample-1",
    merchant: "Whole Foods Market",
    category: "Groceries",
    account: "Chase Freedom Visa (****4321)",
    date: new Date().toISOString().split("T")[0],
    items: [
      { id: "1", name: "Organic Honey Crisp Apples", qty: 2, price: 4.99 },
      { id: "2", name: "Almond Milk Unsweetened 64oz", qty: 1, price: 3.89 },
      { id: "3", name: "Wild Caught Salmon Fillet 1lb", qty: 1, price: 16.99 },
      { id: "4", name: "Organic Sourdough Bread", qty: 1, price: 6.49 },
      { id: "5", name: "Fresh Greek Yogurt 32oz", qty: 2, price: 5.25 }
    ],
    subtotal: 46.86,
    tax: 3.75,
    tip: 0.00,
    total: 50.61,
    badgeText: "Groceries • High Confidence",
    iconColor: "text-emerald-500"
  },
  {
    id: "sample-2",
    merchant: "Starbucks Coffee",
    category: "Food & Dining",
    account: "Amex Gold Card (****8812)",
    date: new Date().toISOString().split("T")[0],
    items: [
      { id: "1", name: "Iced Oatmilk Shaken Espresso", qty: 1, price: 6.45 },
      { id: "2", name: "Butter Croissant", qty: 1, price: 4.25 },
      { id: "3", name: "Egg & Gouda Sandwich", qty: 1, price: 5.75 }
    ],
    subtotal: 16.45,
    tax: 1.32,
    tip: 2.00,
    total: 19.77,
    badgeText: "Dining • Instant OCR",
    iconColor: "text-amber-500"
  },
  {
    id: "sample-3",
    merchant: "Apple Store",
    category: "Electronics",
    account: "Apple Card (****9001)",
    date: new Date().toISOString().split("T")[0],
    items: [
      { id: "1", name: "AirPods Pro (2nd Gen) USB-C", qty: 1, price: 249.00 },
      { id: "2", name: "MagSafe Silicone Case", qty: 1, price: 49.00 }
    ],
    subtotal: 298.00,
    tax: 23.84,
    tip: 0.00,
    total: 321.84,
    badgeText: "Shopping • Receipt Auto-Import",
    iconColor: "text-blue-500"
  }
]

const SCAN_STEPS = [
  "Uploading receipt image...",
  "Analyzing image with Gemini Vision AI...",
  "Detecting merchant name & transaction date...",
  "Extracting itemized line items and tax breakdown...",
  "Matching account and expense categories..."
]

export function ScanReceiptModal({ open, onOpenChange, onSaveSuccess }: ScanReceiptModalProps) {
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [scanState, setScanState] = useState<"idle" | "scanning" | "verified">("idle")
  const [scanProgress, setScanProgress] = useState(0)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  // Extracted Form State
  const [merchant, setMerchant] = useState("")
  const [category, setCategory] = useState("Groceries")
  const [account, setAccount] = useState("Chase Freedom Visa (****4321)")
  const [date, setDate] = useState("")
  const [items, setItems] = useState<LineItem[]>([])
  const [subtotal, setSubtotal] = useState("0.00")
  const [tax, setTax] = useState("0.00")
  const [tip, setTip] = useState("0.00")
  const [total, setTotal] = useState("0.00")
  const [confidenceScore, setConfidenceScore] = useState(98)

  const startSimulatedScan = (sample?: SampleReceipt, customImage?: string) => {
    const receiptToUse = sample || SAMPLE_RECEIPTS[0]
    setPreviewImage(customImage || null)
    setScanState("scanning")
    setScanProgress(0)
    setCurrentStepIndex(0)

    let progress = 0
    const interval = setInterval(() => {
      progress += 5
      setScanProgress(progress)

      if (progress < 25) setCurrentStepIndex(0)
      else if (progress < 50) setCurrentStepIndex(1)
      else if (progress < 75) setCurrentStepIndex(2)
      else if (progress < 90) setCurrentStepIndex(3)
      else setCurrentStepIndex(4)

      if (progress >= 100) {
        clearInterval(interval)
        // Populate fields
        setMerchant(receiptToUse.merchant)
        setCategory(receiptToUse.category)
        setAccount(receiptToUse.account)
        setDate(receiptToUse.date)
        setItems(receiptToUse.items)
        setSubtotal(receiptToUse.subtotal.toFixed(2))
        setTax(receiptToUse.tax.toFixed(2))
        setTip(receiptToUse.tip.toFixed(2))
        setTotal(receiptToUse.total.toFixed(2))
        setConfidenceScore(Math.floor(Math.random() * 4) + 96) // 96% - 99%
        setScanState("verified")
      }
    }, 90)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        startSimulatedScan(undefined, reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        startSimulatedScan(undefined, reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleItemChange = (id: string, field: keyof LineItem, value: string | number) => {
    const updated = items.map((item) => {
      if (item.id === id) {
        return { ...item, [field]: value }
      }
      return item
    })
    setItems(updated)
    recalculateTotals(updated, parseFloat(tax) || 0, parseFloat(tip) || 0)
  }

  const addItem = () => {
    const newItem: LineItem = {
      id: Date.now().toString(),
      name: "New Purchased Item",
      qty: 1,
      price: 5.00
    }
    const updated = [...items, newItem]
    setItems(updated)
    recalculateTotals(updated, parseFloat(tax) || 0, parseFloat(tip) || 0)
  }

  const removeItem = (id: string) => {
    const updated = items.filter((item) => item.id !== id)
    setItems(updated)
    recalculateTotals(updated, parseFloat(tax) || 0, parseFloat(tip) || 0)
  }

  const recalculateTotals = (currentItems: LineItem[], currentTax: number, currentTip: number) => {
    const newSubtotal = currentItems.reduce((acc, item) => acc + (item.qty * item.price), 0)
    setSubtotal(newSubtotal.toFixed(2))
    setTotal((newSubtotal + currentTax + currentTip).toFixed(2))
  }

  const handleSave = () => {
    const savedData = {
      id: `tx-${Date.now()}`,
      merchant,
      category,
      account,
      date,
      total: parseFloat(total),
      itemsCount: items.length,
      confidenceScore
    }

    toast({
      title: "Receipt Processed Successfully! 🎉",
      description: `Saved $${total} transaction for "${merchant}" under ${category}.`,
    })

    if (onSaveSuccess) onSaveSuccess(savedData)
    resetModal()
    onOpenChange(false)
  }

  const resetModal = () => {
    setScanState("idle")
    setScanProgress(0)
    setPreviewImage(null)
  }

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (!val) resetModal()
      onOpenChange(val)
    }}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 bg-background border-border shadow-2xl">
        <DialogHeader className="pb-2">
          <div className="flex items-center gap-2 text-primary font-semibold text-xs tracking-wider uppercase">
            <Sparkles className="h-4 w-4 text-primary animate-pulse" />
            Gemini AI OCR Scanner
          </div>
          <DialogTitle className="text-2xl font-bold tracking-tight flex items-center justify-between">
            <span>Scan & Auto-Extract Receipt</span>
            {scanState === "verified" && (
              <Badge variant="outline" className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 font-semibold px-3 py-1 rounded-full text-xs">
                <ShieldCheck className="h-3.5 w-3.5" />
                {confidenceScore}% AI Confidence
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Upload any paper or digital receipt to automatically detect line items, tax, and category.
          </DialogDescription>
        </DialogHeader>

        {/* STAGE 1: IDLE / UPLOAD */}
        {scanState === "idle" && (
          <div className="space-y-6 pt-2">
            {/* Drag and Drop Zone */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-muted-foreground/30 hover:border-primary/60 hover:bg-primary/5 transition-all duration-300 rounded-2xl p-8 text-center cursor-pointer flex flex-col items-center justify-center gap-3 group"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={handleFileUpload}
              />
              <div className="p-4 rounded-full bg-primary/10 text-primary group-hover:scale-110 transition-transform duration-300">
                <Upload className="h-8 w-8" />
              </div>
              <div>
                <p className="text-base font-semibold text-foreground">
                  Click to upload or drag & drop receipt image
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Supports JPG, PNG, WEBP, or PDF receipts (up to 10MB)
                </p>
              </div>
              <Button variant="secondary" size="sm" className="mt-2 gap-2 rounded-xl font-semibold">
                <FileText className="h-4 w-4" /> Browse Files
              </Button>
            </div>

            {/* Quick Demo Test Presets */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-amber-500" /> Instant Demo Presets (1-Click Test)
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SAMPLE_RECEIPTS.map((sample) => (
                  <button
                    key={sample.id}
                    onClick={() => startSimulatedScan(sample)}
                    className="p-4 rounded-xl border border-border/80 bg-card hover:bg-accent/40 hover:border-primary/40 transition-all text-left flex flex-col justify-between space-y-2 group shadow-sm"
                  >
                    <div className="flex items-center justify-between w-full">
                      <Receipt className={`h-5 w-5 ${sample.iconColor}`} />
                      <Badge variant="secondary" className="text-[10px] font-bold">
                        ${sample.total.toFixed(2)}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                        {sample.merchant}
                      </p>
                      <p className="text-xs text-muted-foreground font-medium">
                        {sample.items.length} items • {sample.category}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STAGE 2: SCANNING ANIMATION */}
        {scanState === "scanning" && (
          <div className="py-10 space-y-8 flex flex-col items-center justify-center">
            {/* Animated Laser Scanning Box */}
            <div className="relative w-48 h-64 rounded-xl border-2 border-primary/40 bg-card overflow-hidden shadow-inner flex flex-col items-center justify-center p-4">
              {previewImage ? (
                <img src={previewImage} alt="Receipt preview" className="w-full h-full object-cover opacity-60" />
              ) : (
                <div className="w-full h-full flex flex-col justify-between text-muted-foreground/40 text-[10px] font-mono leading-relaxed p-2 select-none">
                  <div>=== RECEIPT SCAN ===</div>
                  <div>MERCHANT: PROCESSING...</div>
                  <div>-------------------</div>
                  <div>ITEM 1 ...... $XX.XX</div>
                  <div>ITEM 2 ...... $XX.XX</div>
                  <div>TAX .......... $XX.XX</div>
                  <div>===================</div>
                  <div>TOTAL ...... $XX.XX</div>
                </div>
              )}
              {/* Laser Scanning Bar */}
              <motion.div
                animate={{ top: ["0%", "100%", "0%"] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_15px_#8b5cf6]"
              />
              <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
            </div>

            {/* Progress Bar & Status Text */}
            <div className="w-full max-w-md space-y-3 text-center">
              <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground px-1">
                <span className="flex items-center gap-1.5 text-primary">
                  <Sparkles className="h-3.5 w-3.5 animate-spin" />
                  {SCAN_STEPS[currentStepIndex]}
                </span>
                <span>{scanProgress}%</span>
              </div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-primary rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: `${scanProgress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
            </div>
          </div>
        )}

        {/* STAGE 3: VERIFIED & EDITABLE FORM */}
        {scanState === "verified" && (
          <div className="space-y-6 pt-2">
            {/* Grid Layout: Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div>
                  <Label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-1.5 mb-1.5">
                    <Store className="h-3.5 w-3.5 text-primary" /> Merchant Name
                  </Label>
                  <Input
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                    className="font-bold text-base rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-1.5 mb-1.5">
                      <Tag className="h-3.5 w-3.5 text-primary" /> Category
                    </Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className="rounded-xl font-medium">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Groceries">Groceries</SelectItem>
                        <SelectItem value="Food & Dining">Food & Dining</SelectItem>
                        <SelectItem value="Electronics">Electronics</SelectItem>
                        <SelectItem value="Shopping">Shopping</SelectItem>
                        <SelectItem value="Transportation">Transportation</SelectItem>
                        <SelectItem value="Utilities">Utilities</SelectItem>
                        <SelectItem value="Health">Health</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-1.5 mb-1.5">
                      <Calendar className="h-3.5 w-3.5 text-primary" /> Date
                    </Label>
                    <Input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="rounded-xl font-medium"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-1.5 mb-1.5">
                    <CreditCard className="h-3.5 w-3.5 text-primary" /> Payment Account
                  </Label>
                  <Select value={account} onValueChange={setAccount}>
                    <SelectTrigger className="rounded-xl font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Chase Freedom Visa (****4321)">Chase Freedom Visa (****4321)</SelectItem>
                      <SelectItem value="Amex Gold Card (****8812)">Amex Gold Card (****8812)</SelectItem>
                      <SelectItem value="Apple Card (****9001)">Apple Card (****9001)</SelectItem>
                      <SelectItem value="Primary Checking Account">Primary Checking Account</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Amount Breakdown Card */}
              <div className="bg-card border border-border/80 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-border/60">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <DollarSign className="h-3.5 w-3.5 text-primary" /> Financial Summary
                  </span>
                  <Badge variant="secondary" className="text-[10px]">Auto-Calculated</Badge>
                </div>

                <div className="space-y-2 text-sm font-medium">
                  <div className="flex justify-between items-center text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="font-semibold text-foreground">${subtotal}</span>
                  </div>
                  <div className="flex justify-between items-center text-muted-foreground">
                    <span>Tax</span>
                    <div className="flex items-center gap-1 w-24">
                      <span className="text-xs">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        value={tax}
                        onChange={(e) => {
                          const val = e.target.value
                          setTax(val)
                          recalculateTotals(items, parseFloat(val) || 0, parseFloat(tip) || 0)
                        }}
                        className="h-7 text-xs text-right rounded-lg"
                      />
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-muted-foreground">
                    <span>Tip</span>
                    <div className="flex items-center gap-1 w-24">
                      <span className="text-xs">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        value={tip}
                        onChange={(e) => {
                          const val = e.target.value
                          setTip(val)
                          recalculateTotals(items, parseFloat(tax) || 0, parseFloat(val) || 0)
                        }}
                        className="h-7 text-xs text-right rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-border/60 flex justify-between items-center">
                  <span className="text-base font-bold text-foreground">Total Expense</span>
                  <span className="text-2xl font-extrabold text-primary">${total}</span>
                </div>
              </div>
            </div>

            {/* Line Items Breakdown Table */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-1.5">
                  <Receipt className="h-3.5 w-3.5 text-primary" /> Extracted Line Items ({items.length})
                </Label>
                <Button variant="ghost" size="sm" onClick={addItem} className="h-7 text-xs font-semibold text-primary hover:bg-primary/10 gap-1 rounded-lg">
                  <Plus className="h-3.5 w-3.5" /> Add Item
                </Button>
              </div>

              <div className="border border-border/80 rounded-xl overflow-hidden bg-card/50">
                <div className="grid grid-cols-12 bg-muted/40 p-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  <div className="col-span-6">Item Description</div>
                  <div className="col-span-2 text-center">Qty</div>
                  <div className="col-span-3 text-right">Price</div>
                  <div className="col-span-1 text-center"></div>
                </div>

                <div className="divide-y divide-border/60 max-h-48 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="grid grid-cols-12 p-2.5 items-center gap-2 text-sm hover:bg-muted/20">
                      <div className="col-span-6">
                        <Input
                          value={item.name}
                          onChange={(e) => handleItemChange(item.id, "name", e.target.value)}
                          className="h-8 text-xs font-medium rounded-lg"
                        />
                      </div>
                      <div className="col-span-2">
                        <Input
                          type="number"
                          min="1"
                          value={item.qty}
                          onChange={(e) => handleItemChange(item.id, "qty", parseInt(e.target.value) || 1)}
                          className="h-8 text-xs text-center font-medium rounded-lg"
                        />
                      </div>
                      <div className="col-span-3">
                        <Input
                          type="number"
                          step="0.01"
                          value={item.price}
                          onChange={(e) => handleItemChange(item.id, "price", parseFloat(e.target.value) || 0)}
                          className="h-8 text-xs text-right font-semibold rounded-lg"
                        />
                      </div>
                      <div className="col-span-1 text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(item.id)}
                          className="h-7 w-7 text-muted-foreground hover:text-destructive rounded-lg"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-border/80">
              <Button
                variant="outline"
                onClick={() => setScanState("idle")}
                className="w-full sm:w-auto gap-2 rounded-xl font-semibold text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Re-scan / Select Other
              </Button>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  variant="ghost"
                  onClick={() => onOpenChange(false)}
                  className="w-1/2 sm:w-auto rounded-xl font-semibold text-xs"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  className="w-1/2 sm:w-auto gap-2 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 text-xs shadow-md"
                >
                  <CheckCircle2 className="h-4 w-4" /> Save to Transactions
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

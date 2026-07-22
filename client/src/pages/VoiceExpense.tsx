import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { 
  Mic, 
  MicOff, 
  CheckCircle2, 
  Sparkles, 
  Volume2, 
  RotateCcw, 
  Check, 
  CreditCard, 
  Calendar, 
  Tag, 
  Building2, 
  ArrowUpRight
} from "lucide-react"
import { motion } from "framer-motion"

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } }
}

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
}

const RECENT_VOICE_LOGS = [
  {
    id: "v-101",
    rawAudioText: '"Spent ₹340 on Starbucks coffee today at 4 PM"',
    merchant: "Starbucks Coffee",
    category: "Food & Dining",
    amount: "₹340.00",
    confidence: "99%",
    status: "Saved",
    time: "Today, 4:15 PM"
  },
  {
    id: "v-102",
    rawAudioText: '"Paid electricity bill 1200 rupees via UPI"',
    merchant: "Electricity Dept",
    category: "Utilities",
    amount: "₹1,200.00",
    confidence: "97%",
    status: "Saved",
    time: "Today, 11:30 AM"
  },
  {
    id: "v-103",
    rawAudioText: '"Groceries for 2450 at DMart superstore"',
    merchant: "DMart Retail",
    category: "Groceries",
    amount: "₹2,450.00",
    confidence: "95%",
    status: "Saved",
    time: "Yesterday, 7:20 PM"
  },
  {
    id: "v-104",
    rawAudioText: '"Uber cab fare 450 rs to airport"',
    merchant: "Uber Cabs",
    category: "Transport",
    amount: "₹450.00",
    confidence: "98%",
    status: "Saved",
    time: "20 Jul, 2:10 PM"
  }
]

const EXAMPLE_COMMANDS = [
  "Spent ₹340 on Starbucks coffee today",
  "Paid ₹1,200 for electricity bill via HDFC Card",
  "Bought groceries at DMart for ₹2,450",
  "Cab ride to airport 450 rupees",
  "Subscribed to Netflix for ₹649 monthly"
]

export default function VoiceExpense() {
  const [isRecording, setIsRecording] = useState(false)
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [activeLog, setActiveLog] = useState({
    merchant: "Starbucks Coffee",
    amount: "₹340.00",
    category: "Food & Dining",
    date: "Today, 4:15 PM",
    paymentMethod: "HDFC Credit Card",
    confidence: "99% High Confidence",
    rawPrompt: '"Spent ₹340 on Starbucks coffee today"'
  })

  useEffect(() => {
    let interval: any
    if (isRecording) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1)
      }, 1000)
    } else {
      setTimerSeconds(0)
    }
    return () => clearInterval(interval)
  }, [isRecording])

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleStartRecording = () => {
    setIsRecording(true)
    setSavedSuccess(false)
  }

  const handleStopRecording = () => {
    setIsRecording(false)
  }

  const handleSaveTransaction = () => {
    setSavedSuccess(true)
    setTimeout(() => setSavedSuccess(false), 3000)
  }

  const handleSelectExample = (cmd: string) => {
    setActiveLog({
      merchant: cmd.includes("Starbucks") ? "Starbucks Coffee" : cmd.includes("DMart") ? "DMart Superstore" : cmd.includes("electricity") ? "State Electricity Board" : "Uber Mobility",
      amount: cmd.match(/₹[\d,]+/)?.[0] || "₹450.00",
      category: cmd.includes("groceries") || cmd.includes("DMart") ? "Groceries" : cmd.includes("bill") ? "Utilities" : "Food & Dining",
      date: "Just now",
      paymentMethod: "HDFC Premium Card",
      confidence: "98% High Confidence",
      rawPrompt: `"${cmd}"`
    })
    setSavedSuccess(false)
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-8">
      {/* Top Header */}
      <motion.div variants={item} className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-bold px-2.5 py-0.5 rounded-full text-xs">
            <Sparkles className="h-3 w-3 mr-1" /> Natural Language AI
          </Badge>
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">AI Voice Expense Logging</h2>
        <p className="text-muted-foreground text-sm font-medium">Add expenses naturally using your voice.</p>
      </motion.div>

      {/* KPI Summary Cards */}
      <motion.div variants={item} className="grid gap-4 md:grid-cols-3">
        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Voice Logs Today</CardTitle>
            <div className="p-2 bg-primary/10 rounded-full group-hover:bg-primary/20 transition-colors">
              <Mic className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">8</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                +2 logs
              </span>
              <span className="text-xs text-muted-foreground ml-2 font-medium">from yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Successfully Added</CardTitle>
            <div className="p-2 bg-emerald-500/10 rounded-full group-hover:bg-emerald-500/20 transition-colors">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">7</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                100% Verified
              </span>
              <span className="text-xs text-muted-foreground ml-2 font-medium">1 pending review</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Average Recognition Accuracy</CardTitle>
            <div className="p-2 bg-purple-500/10 rounded-full group-hover:bg-purple-500/20 transition-colors">
              <Volume2 className="h-4 w-4 text-purple-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">98.4%</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-purple-600 bg-purple-500/10 px-2 py-0.5 rounded-full">
                High Precision Model
              </span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Grid: Microphone Console & Recognized Details */}
      <motion.div variants={item} className="grid gap-6 lg:grid-cols-12">
        {/* Large Card: Recording Console */}
        <Card className="lg:col-span-7 shadow-sm border-border/60 rounded-2xl bg-card overflow-hidden flex flex-col justify-between">
          <CardHeader className="border-b border-border/40 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold">Voice Recorder Console</CardTitle>
                <CardDescription className="text-xs">Tap the microphone and speak your transaction naturally.</CardDescription>
              </div>
              <Badge variant="outline" className={`px-2.5 py-1 text-xs font-bold rounded-full ${isRecording ? 'bg-destructive/10 text-destructive border-destructive/30 animate-pulse' : 'bg-muted text-muted-foreground'}`}>
                {isRecording ? '● Live Recording' : 'Ready'}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="py-10 flex flex-col items-center justify-center space-y-6">
            {/* Animated Microphone Button */}
            <div className="relative flex items-center justify-center">
              {isRecording && (
                <>
                  <motion.div 
                    animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0.1, 0.6] }} 
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }} 
                    className="absolute w-32 h-32 rounded-full bg-primary/20"
                  />
                  <motion.div 
                    animate={{ scale: [1, 1.6, 1], opacity: [0.4, 0, 0.4] }} 
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.3, ease: "easeInOut" }} 
                    className="absolute w-32 h-32 rounded-full bg-primary/10"
                  />
                </>
              )}
              
              <Button
                size="icon"
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                className={`h-24 w-24 rounded-full shadow-xl transition-all duration-300 relative z-10 ${
                  isRecording 
                    ? "bg-destructive text-destructive-foreground hover:bg-destructive/90 scale-105" 
                    : "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105"
                }`}
              >
                {isRecording ? <MicOff className="h-10 w-10 animate-bounce" /> : <Mic className="h-10 w-10" />}
              </Button>
            </div>

            {/* Recording Status & Wave Animation */}
            <div className="text-center space-y-2">
              <p className="text-sm font-bold text-foreground tracking-wide">
                {isRecording ? "Listening to your voice..." : "Click microphone to start recording"}
              </p>
              <p className="text-xs text-muted-foreground font-mono font-medium">
                Timer: <span className="text-primary font-bold">{formatTimer(timerSeconds)}</span>
              </p>
            </div>

            {/* Wave Visualizer Animation */}
            <div className="flex items-center justify-center gap-1.5 h-10 w-full max-w-xs">
              {[0.4, 0.8, 1.2, 0.6, 1.5, 0.9, 1.3, 0.5, 1.1, 0.7].map((_, idx) => (
                <motion.div
                  key={idx}
                  animate={isRecording ? { height: ["20%", "90%", "30%", "100%", "20%"] } : { height: "20%" }}
                  transition={isRecording ? { duration: 0.6 + idx * 0.1, repeat: Infinity, repeatType: "reverse" } : { duration: 0.3 }}
                  className={`w-1.5 rounded-full ${isRecording ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                />
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <Button
                variant={isRecording ? "secondary" : "default"}
                onClick={handleStartRecording}
                disabled={isRecording}
                className="rounded-xl px-6 font-bold shadow-sm"
              >
                <Mic className="h-4 w-4 mr-2" /> Start Recording
              </Button>
              <Button
                variant={isRecording ? "destructive" : "outline"}
                onClick={handleStopRecording}
                disabled={!isRecording}
                className="rounded-xl px-6 font-bold shadow-sm"
              >
                <MicOff className="h-4 w-4 mr-2" /> Stop Recording
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Right Side Column: Recognized Transaction & Examples */}
        <div className="lg:col-span-5 space-y-6">
          {/* Recognized Transaction Card */}
          <Card className="shadow-sm border-border/60 rounded-2xl bg-card overflow-hidden">
            <CardHeader className="bg-primary/5 pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" /> Recognized Transaction
                </CardTitle>
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[11px] font-bold px-2 py-0.5">
                  {activeLog.confidence}
                </Badge>
              </div>
              <CardDescription className="text-xs text-muted-foreground italic font-medium pt-1">
                Raw Input: {activeLog.rawPrompt}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-3.5">
              <div className="flex justify-between items-center py-1.5 border-b border-border/40">
                <span className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-primary" /> Merchant
                </span>
                <span className="text-sm font-bold text-foreground">{activeLog.merchant}</span>
              </div>

              <div className="flex justify-between items-center py-1.5 border-b border-border/40">
                <span className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                  <Tag className="h-3.5 w-3.5 text-primary" /> Category
                </span>
                <Badge variant="secondary" className="font-semibold text-xs rounded-full">
                  {activeLog.category}
                </Badge>
              </div>

              <div className="flex justify-between items-center py-1.5 border-b border-border/40">
                <span className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                  <CreditCard className="h-3.5 w-3.5 text-primary" /> Amount
                </span>
                <span className="text-base font-extrabold text-foreground">{activeLog.amount}</span>
              </div>

              <div className="flex justify-between items-center py-1.5 border-b border-border/40">
                <span className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-primary" /> Date & Time
                </span>
                <span className="text-xs font-semibold text-muted-foreground">{activeLog.date}</span>
              </div>

              <div className="flex justify-between items-center py-1.5">
                <span className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                  <CreditCard className="h-3.5 w-3.5 text-primary" /> Payment Method
                </span>
                <span className="text-xs font-semibold text-foreground">{activeLog.paymentMethod}</span>
              </div>

              {savedSuccess && (
                <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 text-xs font-bold flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" /> Transaction successfully saved to ledger!
                </motion.div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button onClick={handleSaveTransaction} className="rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 h-9">
                  <Check className="h-4 w-4 mr-1.5" /> Save Transaction
                </Button>
                <Button variant="outline" onClick={() => setIsRecording(true)} className="rounded-xl font-bold border-border/60 h-9">
                  <RotateCcw className="h-4 w-4 mr-1.5" /> Record Again
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Example Voice Commands Card */}
          <Card className="shadow-sm border-border/60 rounded-2xl bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-foreground">Example Voice Commands</CardTitle>
              <CardDescription className="text-xs">Click any prompt to preview AI extraction</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {EXAMPLE_COMMANDS.map((cmd, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectExample(cmd)}
                  className="w-full text-left p-2.5 rounded-xl border border-border/50 bg-muted/20 hover:bg-primary/5 hover:border-primary/30 transition-all text-xs font-medium text-foreground flex items-center justify-between group"
                >
                  <span>"{cmd}"</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* Bottom Table: Recent Voice Logs */}
      <motion.div variants={item} className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold tracking-tight text-foreground">Recent Voice Logs</h3>
          <span className="text-xs font-medium text-muted-foreground">Showing last {RECENT_VOICE_LOGS.length} transcripts</span>
        </div>

        <div className="rounded-2xl border border-border/60 bg-card overflow-hidden shadow-sm">
          <div className="relative w-full overflow-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="hover:bg-transparent border-b-border/60">
                  <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground h-11">Transcript</TableHead>
                  <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground h-11">Merchant</TableHead>
                  <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground hidden sm:table-cell h-11">Category</TableHead>
                  <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground h-11 text-right">Amount</TableHead>
                  <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground hidden md:table-cell h-11 text-center">Confidence</TableHead>
                  <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground h-11 text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {RECENT_VOICE_LOGS.map((log, index) => (
                  <motion.tr
                    key={log.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                    className="group hover:bg-muted/30 transition-colors border-b border-border/40 last:border-0"
                  >
                    <TableCell className="font-medium text-xs text-foreground italic max-w-xs truncate">{log.rawAudioText}</TableCell>
                    <TableCell className="font-bold text-sm text-foreground">{log.merchant}</TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="secondary" className="text-[11px] font-semibold rounded-full px-2 py-0.5">
                        {log.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-extrabold text-sm text-foreground">{log.amount}</TableCell>
                    <TableCell className="hidden md:table-cell text-center">
                      <span className="inline-flex items-center text-[11px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        {log.confidence}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="inline-flex items-center text-xs font-bold text-emerald-600 gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> {log.status}
                      </span>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

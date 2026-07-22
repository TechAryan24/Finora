import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Bot, 
  Sparkles, 
  Send, 
  HelpCircle, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  User, 
  Lightbulb, 
  ArrowUpRight,
  ChevronRight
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

const SUGGESTED_QUESTIONS = [
  "How much did I spend this month?",
  "Can I afford a vacation?",
  "Show my biggest expenses.",
  "How can I save ₹5000?"
]

const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: "copilot",
    text: "Hello! I am your AI Financial Copilot. I have analyzed your accounts, transactions, and budgets for July. How can I assist you today?",
    time: "10:00 AM",
    insights: [
      "Total Balance: $18,450.00 across 4 accounts",
      "Current Month Spend: $3,670.00 (On track)",
      "Savings Rate: +18.2%"
    ]
  },
  {
    id: 2,
    sender: "user",
    text: "How much did I spend this month?",
    time: "10:02 AM"
  },
  {
    id: 3,
    sender: "copilot",
    text: "You have spent $3,670.00 so far this month across all categories. Your top spending categories are Food & Dining ($1,250.00) and Groceries ($840.00). You are currently $180 under your total budget limit for July.",
    time: "10:02 AM",
    insights: [
      "Food & Dining: $1,250 (34% of total)",
      "Groceries: $840 (23% of total)",
      "Remaining Budget: $180"
    ]
  }
]

const RECENT_CONVERSATIONS = [
  { id: "c-1", title: "July Budget Breakdown", date: "Today", count: "4 messages" },
  { id: "c-2", title: "Vacation Savings Feasibility", date: "Yesterday", count: "6 messages" },
  { id: "c-3", title: "Subscription Audit & Savings", date: "20 Jul", count: "3 messages" }
]

export default function FinancialCopilot() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [inputQuery, setInputQuery] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  const handleSendMessage = (queryText?: string) => {
    const textToSend = queryText || inputQuery
    if (!textToSend.trim()) return

    const userMsg = {
      id: Date.now(),
      sender: "user",
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    setMessages(prev => [...prev, userMsg])
    setInputQuery("")
    setIsTyping(true)

    setTimeout(() => {
      let botResponse = "Based on your financial data, your current income and expense metrics support this action comfortably while retaining a healthy cash reserve buffer."
      let botInsights: string[] = []

      if (textToSend.includes("spend this month")) {
        botResponse = "You have spent $3,670.00 so far this month across all categories. Your largest category is Food & Dining ($1,250)."
        botInsights = ["Total Spend: $3,670.00", "Top Category: Food & Dining ($1,250)", "Under Budget by: $180"]
      } else if (textToSend.includes("vacation")) {
        botResponse = "Yes! Based on your projected cashflow and $650 monthly savings rate, you can afford a $1,500 vacation next month without touching your emergency fund."
        botInsights = ["Recommended Trip Budget: $1,200 - $1,500", "Projected Balance Post-Trip: $12,780", "Emergency Reserve Preserved: 100%"]
      } else if (textToSend.includes("biggest expenses")) {
        botResponse = "Your 3 biggest single expenses this month were: 1. Apartment Rent ($1,400), 2. Supermarket Grocery run ($420), and 3. Annual Tech Subscription ($299)."
        botInsights = ["Rent: $1,400.00", "Groceries: $420.00", "Tech Subscription: $299.00"]
      } else if (textToSend.includes("₹5000") || textToSend.includes("save")) {
        botResponse = "To save an extra ₹5,000 / $60 this month: 1. Cap weekend restaurant dining (-$35), 2. Cancel unused streaming services (-$15), and 3. Switch to bulk grocery purchases (-$20)."
        botInsights = ["Dining Optimization: +$35", "Subscription Cancellation: +$15", "Bulk Groceries: +$20"]
      }

      const botMsg = {
        id: Date.now() + 1,
        sender: "copilot",
        text: botResponse,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        insights: botInsights.length > 0 ? botInsights : undefined
      }

      setMessages(prev => [...prev, botMsg])
      setIsTyping(false)
    }, 1000)
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-8">
      {/* Top Header */}
      <motion.div variants={item} className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-bold px-2.5 py-0.5 rounded-full text-xs">
            <Sparkles className="h-3 w-3 mr-1" /> Conversational Financial Assistant
          </Badge>
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">AI Financial Copilot</h2>
        <p className="text-muted-foreground text-sm font-medium">Your personal intelligent financial assistant integrated directly into your workspace.</p>
      </motion.div>

      {/* KPI Summary Cards */}
      <motion.div variants={item} className="grid gap-4 md:grid-cols-3">
        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Questions Asked</CardTitle>
            <div className="p-2 bg-primary/10 rounded-full group-hover:bg-primary/20 transition-colors">
              <MessageSquare className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">42</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                +8 this week
              </span>
              <span className="text-xs text-muted-foreground ml-2 font-medium">queries resolved</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">AI Accuracy</CardTitle>
            <div className="p-2 bg-emerald-500/10 rounded-full group-hover:bg-emerald-500/20 transition-colors">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">99.1%</div>
            <p className="text-xs text-muted-foreground mt-3 font-medium">Verified against ledger balance</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden relative group border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Insights Generated</CardTitle>
            <div className="p-2 bg-purple-500/10 rounded-full group-hover:bg-purple-500/20 transition-colors">
              <Lightbulb className="h-4 w-4 text-purple-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-foreground">128</div>
            <div className="flex items-center mt-3">
              <span className="inline-flex items-center text-xs font-semibold text-purple-600 bg-purple-500/10 px-2 py-0.5 rounded-full">
                Saved $450 total
              </span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Grid: Copilot Workspace Chat & Sidebar */}
      <motion.div variants={item} className="grid gap-6 lg:grid-cols-12">
        {/* Main Dashboard Chat Container */}
        <Card className="lg:col-span-8 shadow-sm border-border/60 rounded-2xl bg-card overflow-hidden flex flex-col justify-between h-[620px]">
          {/* Chat Header */}
          <CardHeader className="border-b border-border/40 py-3.5 px-6 flex flex-row items-center justify-between bg-muted/20">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary text-primary-foreground rounded-xl">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-base font-bold text-foreground">Copilot Intelligence Console</CardTitle>
                <CardDescription className="text-xs font-medium">Connected to active accounts ledger</CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs font-bold px-2.5 py-0.5 rounded-full">
              ● Online
            </Badge>
          </CardHeader>

          {/* Messages View */}
          <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'copilot' && (
                  <div className="p-2 bg-primary/10 rounded-full h-8 w-8 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                )}

                <div className={`max-w-[80%] space-y-2 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`p-4 rounded-2xl text-xs sm:text-sm font-medium leading-relaxed shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-primary text-primary-foreground rounded-tr-none font-semibold'
                      : 'bg-muted/40 border border-border/60 text-foreground rounded-tl-none'
                  }`}>
                    <p>{msg.text}</p>

                    {msg.insights && msg.insights.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-border/50 space-y-1.5">
                        <span className="text-[11px] font-bold text-primary uppercase tracking-wider block">Key Metrics</span>
                        {msg.insights.map((ins, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs font-semibold text-muted-foreground bg-background/60 p-1.5 rounded-lg border border-border/40">
                            <Sparkles className="h-3 w-3 text-primary shrink-0" />
                            <span>{ins}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-muted-foreground px-1 block text-right">
                    {msg.time}
                  </span>
                </div>

                {msg.sender === 'user' && (
                  <div className="p-2 bg-muted rounded-full h-8 w-8 flex items-center justify-center shrink-0 mt-1">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
              </motion.div>
            ))}

            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-xs text-muted-foreground font-semibold p-2">
                <Bot className="h-4 w-4 text-primary animate-pulse" />
                <span>Copilot is calculating financial models...</span>
              </motion.div>
            )}

            <div ref={chatEndRef} />
          </CardContent>

          {/* Input Console */}
          <div className="p-4 border-t border-border/40 bg-card">
            <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex items-center gap-2">
              <Input
                type="text"
                placeholder="Ask Copilot about your spending, savings, or budgets..."
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                className="flex-1 bg-muted/30 border-border/60 rounded-xl h-11 text-xs sm:text-sm font-medium focus-visible:ring-1 focus-visible:ring-primary"
              />
              <Button type="submit" disabled={!inputQuery.trim()} className="h-11 px-5 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm">
                <Send className="h-4 w-4 mr-1" /> Ask
              </Button>
            </form>
          </div>
        </Card>

        {/* Right Side Column: Suggested Questions & Recent Conversations */}
        <div className="lg:col-span-4 space-y-6">
          {/* Suggested Questions Card */}
          <Card className="shadow-sm border-border/60 rounded-2xl bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-primary" /> Suggested Questions
              </CardTitle>
              <CardDescription className="text-xs">Click any query to ask Copilot instantly</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {SUGGESTED_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  className="w-full text-left p-3 rounded-xl border border-border/50 bg-muted/20 hover:bg-primary/5 hover:border-primary/30 transition-all text-xs font-semibold text-foreground flex items-center justify-between group"
                >
                  <span>{q}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Recent Conversations Card */}
          <Card className="shadow-sm border-border/60 rounded-2xl bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" /> Recent Conversations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {RECENT_CONVERSATIONS.map((conv) => (
                <div key={conv.id} className="p-3 rounded-xl border border-border/40 bg-card hover:bg-muted/30 transition-colors flex items-center justify-between cursor-pointer">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-foreground">{conv.title}</p>
                    <p className="text-[10px] text-muted-foreground font-medium">{conv.count} • {conv.date}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-bold text-primary border-primary/20">
                    View
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </motion.div>
  )
}

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Bot, 
  Sparkles, 
  Send, 
  MessageSquare, 
  CheckCircle2, 
  User, 
  Lightbulb, 
  ChevronRight,
  Mic
} from "lucide-react"
import { motion } from "framer-motion"
import { useCurrency } from "@/context/CurrencyContext"
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition"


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
]

const RECENT_CONVERSATIONS = [
  { id: "c-1", title: "Monthly Budget Breakdown", date: "Today", count: "4 messages" },
  { id: "c-2", title: "Vacation Savings Feasibility", date: "Yesterday", count: "6 messages" },
  { id: "c-3", title: "Subscription Audit & Savings", date: "20 Jul", count: "3 messages" }
]

export default function FinancialCopilot() {
  const { format } = useCurrency()
  const [messages, setMessages] = useState<any[]>([])
  const [inputQuery, setInputQuery] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const { isListening, startListening, stopListening } = useVoiceRecognition({
    onTranscript: (text) => {
      setInputQuery(text)
    }
  })


  useEffect(() => {
    const initialPrompt = sessionStorage.getItem('finora_initial_ai_prompt')
    if (initialPrompt) {
      setInputQuery(initialPrompt)
      sessionStorage.removeItem('finora_initial_ai_prompt')
    }
  }, [])

  useEffect(() => {
    setMessages([
      {
        id: 1,
        sender: "copilot",
        text: "Hello! I am your AI Financial Copilot. I have analyzed your accounts, transactions, and budgets for this month. How can I assist you today?",
        time: "10:00 AM",
        insights: [
          `Total Balance: ${format(18450)} across connected accounts`,
          `Current Month Spend: ${format(3670)} (On track)`,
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
        text: `You have spent ${format(3670)} so far this month across all categories. Your top spending categories are Food & Dining (${format(1250)}) and Groceries (${format(840)}). You are currently ${format(180)} under your total budget limit.`,
        time: "10:02 AM",
        actions: ["View Category Breakdown", "Adjust Budget Limits"]
      }
    ])
  }, [format])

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
        botResponse = `You have spent ${format(3670)} so far this month across all categories. Your largest category is Food & Dining (${format(1250)}).`
        botInsights = [`Total Spend: ${format(3670)}`, `Top Category: Food & Dining (${format(1250)})`, `Under Budget by: ${format(180)}`]
      } else if (textToSend.includes("vacation")) {
        botResponse = `Yes! You have a surplus of ${format(1200)} in discretionary savings this month. A vacation budget of ${format(800)} is fully feasible.`
        botInsights = [`Discretionary Cash: ${format(1200)}`, `Recommended Budget: ${format(800)}`, `Buffer Remaining: ${format(400)}`]
      } else if (textToSend.includes("expenses")) {
        botResponse = `Your top 3 expenses this month are Apple Store (${format(1200)}), Delta Airlines (${format(850)}), and DMart Groceries (${format(320)}).`
        botInsights = [`Apple Store: ${format(1200)}`, `Delta Airlines: ${format(850)}`, `DMart: ${format(320)}`]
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
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 pb-8 h-[calc(100vh-6rem)] flex flex-col">
      {/* Header */}
      <motion.div variants={item} className="flex flex-col gap-1 shrink-0">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-bold px-2.5 py-0.5 rounded-full text-xs">
            <Sparkles className="h-3 w-3 mr-1" /> Autonomous Financial Advisor
          </Badge>
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">AI Financial Copilot</h2>
        <p className="text-muted-foreground text-sm font-medium">Ask questions about your net worth, transaction history, and budget optimization in plain conversational English.</p>
      </motion.div>

      {/* Main Chat Console Grid */}
      <motion.div variants={item} className="grid gap-6 lg:grid-cols-12 flex-1 min-h-0">
        {/* Left Column: Interactive Chat Box (8 cols) */}
        <Card className="lg:col-span-8 shadow-sm border-border/60 rounded-2xl bg-card flex flex-col overflow-hidden h-full">
          <CardHeader className="border-b border-border/40 pb-3 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold text-foreground">Finora AI Copilot</CardTitle>
                  <CardDescription className="text-xs font-medium text-emerald-500 flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Active & Synced with Database
                  </CardDescription>
                </div>
              </div>
              <Badge variant="secondary" className="text-xs font-bold rounded-full">Gemini 1.5 Pro</Badge>
            </div>
          </CardHeader>

          {/* Messages Stream Container */}
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'copilot' && (
                  <div className="p-2 rounded-xl bg-primary/10 text-primary shrink-0 h-9 w-9 flex items-center justify-center">
                    <Bot className="h-5 w-5" />
                  </div>
                )}

                <div className={`space-y-2 max-w-[85%] ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-primary text-primary-foreground font-semibold rounded-tr-none'
                      : 'bg-muted/40 border border-border/50 text-foreground font-medium rounded-tl-none'
                  }`}>
                    <p>{msg.text}</p>

                    {msg.insights && msg.insights.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-border/40 space-y-1.5">
                        <p className="text-xs font-bold text-primary flex items-center gap-1">
                          <Sparkles className="h-3.5 w-3.5" /> Key Data Points:
                        </p>
                        {msg.insights.map((ins: string, idx: number) => (
                          <div key={idx} className="flex items-center gap-2 text-xs text-muted-foreground font-semibold bg-background/50 p-2 rounded-xl border border-border/30">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                            <span>{ins}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className={`text-[10px] font-semibold text-muted-foreground px-1 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                    {msg.time}
                  </p>
                </div>

                {msg.sender === 'user' && (
                  <div className="p-2 rounded-xl bg-muted text-foreground shrink-0 h-9 w-9 flex items-center justify-center font-bold text-xs">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-3 items-center">
                <div className="p-2 rounded-xl bg-primary/10 text-primary shrink-0 h-9 w-9 flex items-center justify-center">
                  <Bot className="h-5 w-5 animate-spin" />
                </div>
                <div className="p-3 rounded-2xl bg-muted/40 border border-border/50 text-xs font-semibold text-muted-foreground flex items-center gap-2">
                  <span className="h-2 w-2 bg-primary rounded-full animate-ping" /> Finora Copilot is computing response...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </CardContent>

          {/* Bottom Query Input Form */}
          <div className="p-4 border-t border-border/40 bg-card shrink-0 space-y-2">
            {isListening && (
              <div className="text-xs font-semibold text-primary flex items-center gap-2 animate-pulse">
                <Mic className="h-4 w-4 animate-bounce text-primary" />
                <span>Listening... speak your question now.</span>
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSendMessage()
              }}
              className="flex items-center gap-2"
            >
              <Input
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                placeholder="Ask anything about your money, e.g. 'How much did I spend on dining?'..."
                className="flex-1 rounded-xl h-11 text-sm font-semibold"
              />
              <Button
                type="button"
                variant={isListening ? "destructive" : "outline"}
                size="icon"
                onClick={isListening ? stopListening : startListening}
                className={`rounded-xl h-11 w-11 shrink-0 ${isListening ? "animate-pulse" : "hover:bg-primary/10"}`}
                title="Dictate prompt with Voice Mic"
              >
                <Mic className={`h-4 w-4 ${isListening ? "animate-bounce" : "text-primary"}`} />
              </Button>
              <Button type="submit" disabled={!inputQuery.trim() || isTyping} className="rounded-xl h-11 px-5 font-bold gap-2 bg-primary text-primary-foreground">
                <span>Send</span> <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>

        </Card>

        {/* Right Column: Suggested Questions & Recent Conversations (4 cols) */}
        <div className="lg:col-span-4 space-y-6 flex flex-col justify-between h-full">
          {/* Suggested Questions Card */}
          <Card className="shadow-sm border-border/60 rounded-2xl bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-500" /> Suggested Prompts
              </CardTitle>
              <CardDescription className="text-xs">Click any prompt to instantly query AI</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {SUGGESTED_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  className="w-full text-left p-3 rounded-xl border border-border/50 bg-muted/20 hover:bg-primary/5 hover:border-primary/30 transition-all text-xs font-semibold text-foreground flex items-center justify-between group"
                >
                  <span>"{q}"</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Recent Conversations Card */}
          <Card className="shadow-sm border-border/60 rounded-2xl bg-card flex-1 flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary" /> Conversation History
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 flex-1">
              {RECENT_CONVERSATIONS.map((conv) => (
                <div key={conv.id} className="p-3 rounded-xl border border-border/40 bg-muted/10 hover:bg-muted/30 transition-colors flex items-center justify-between cursor-pointer">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-foreground">{conv.title}</p>
                    <p className="text-[10px] text-muted-foreground font-semibold">{conv.date} • {conv.count}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-bold">Active</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </motion.div>
  )
}

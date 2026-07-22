import { Link, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { 
  LayoutDashboard, 
  Wallet, 
  ArrowRightLeft, 
  PieChart, 
  FileText, 
  Bot, 
  Settings,
  Mic,
  BarChart2,
  TrendingUp,
  Activity,
  Sparkles
} from "lucide-react"

const mainNavItems = [
  { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { title: "Accounts", href: "/accounts", icon: Wallet },
  { title: "Transactions", href: "/transactions", icon: ArrowRightLeft },
  { title: "Budgets", href: "/budgets", icon: PieChart },
  { title: "Reports", href: "/reports", icon: FileText },
]

const aiNavItems = [
  { title: "AI Insights", href: "/ai-insights", icon: Sparkles },
  { title: "Voice Expense", href: "/voice-expense", icon: Mic },
  { title: "Pattern Analyzer", href: "/spending-pattern", icon: BarChart2 },
  { title: "Spending Forecast", href: "/spending-forecast", icon: TrendingUp },
  { title: "Health Score", href: "/health-score", icon: Activity },
  { title: "AI Copilot", href: "/financial-copilot", icon: Bot },
]

const sidebarSettingsItem = { title: "Settings", href: "/settings", icon: Settings }

export function Sidebar({ className }: React.HTMLAttributes<HTMLDivElement>) {
  const location = useLocation()
  const pathname = location.pathname

  const renderLink = (item: { title: string, href: string, icon: any }) => {
    const isActive = pathname === item.href

    return (
      <Link
        key={item.href}
        to={item.href}
        className={cn(
          "relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200",
          isActive 
            ? "bg-primary/10 text-primary" 
            : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
        )}
      >
        <item.icon className={cn("h-4 w-4 shrink-0", isActive ? "text-primary" : "text-muted-foreground")} />
        <span className="truncate">{item.title}</span>
      </Link>
    )
  }

  return (
    <nav className={cn("hidden lg:flex flex-col w-[260px] border-r border-border/40 bg-background h-[calc(100vh-3.5rem)]", className)}>
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
            Core App
          </div>
          {mainNavItems.map(renderLink)}
        </div>

        <div className="space-y-1">
          <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-primary/80 flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-primary" />
            AI Intelligence
          </div>
          {aiNavItems.map(renderLink)}
        </div>
      </div>

      <div className="p-3 border-t border-border/40 space-y-1">
        {renderLink(sidebarSettingsItem)}
      </div>
    </nav>
  )
}

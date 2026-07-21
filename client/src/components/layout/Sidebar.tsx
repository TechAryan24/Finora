import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Wallet, ArrowRightLeft, PieChart, FileText, Bot, Settings } from "lucide-react"

const sidebarNavItems = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Accounts", href: "/accounts", icon: Wallet },
  { title: "Transactions", href: "/transactions", icon: ArrowRightLeft },
  { title: "Budgets", href: "/budgets", icon: PieChart },
  { title: "Reports", href: "/reports", icon: FileText },
  { title: "AI Insights", href: "/ai-insights", icon: Bot },
  { title: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar({ className }: React.HTMLAttributes<HTMLDivElement>) {
  // Using a mock pathname until router is fully integrated
  const pathname = "/dashboard"

  return (
    <nav className={cn("hidden md:flex flex-col w-64 border-r border-border bg-background h-[calc(100vh-3.5rem)]", className)}>
      <div className="flex-1 overflow-auto py-4">
        <ul className="grid gap-1 px-2">
          {sidebarNavItems.map((item, index) => {
            const isActive = pathname === item.href
            return (
              <li key={index}>
                <Link
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                    isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.title}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}

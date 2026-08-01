import { useEffect } from "react"
import { Menu, Search, Settings, LogOut, User } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown"
import { Link, useNavigate } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/hooks/useAuth"

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useState } from "react"
import { 
  LayoutDashboard, 
  Wallet, 
  ArrowRightLeft, 
  PieChart, 
  FileText, 
  Bot, 
  Sparkles, 
  Activity, 
  TrendingUp 
} from "lucide-react"

const mobileNavItems = [
  { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { title: "Accounts", href: "/accounts", icon: Wallet },
  { title: "Transactions", href: "/transactions", icon: ArrowRightLeft },
  { title: "Budgets", href: "/budgets", icon: PieChart },
  { title: "Reports", href: "/reports", icon: FileText },
]

const mobileAiItems = [
  { title: "AI Insights", href: "/ai-insights", icon: Sparkles },
  { title: "Health Score", href: "/health-score", icon: Activity },
  { title: "Spending Forecast", href: "/spending-forecast", icon: TrendingUp },
  { title: "AI Copilot", href: "/financial-copilot", icon: Bot },
]

export function Navbar() {
  const { user, dbUser, logout, syncUserWithBackend } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleProfileUpdate = () => {
      syncUserWithBackend().catch(() => {})
    }
    window.addEventListener('userProfileUpdated', handleProfileUpdate)
    window.addEventListener('financialDataChanged', handleProfileUpdate)
    return () => {
      window.removeEventListener('userProfileUpdated', handleProfileUpdate)
      window.removeEventListener('financialDataChanged', handleProfileUpdate)
    }
  }, [syncUserWithBackend])

  // User details fallback order: PostgreSQL dbUser -> Supabase user metadata -> Email fallback
  const displayName =
    dbUser?.name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "User"

  const userEmail = dbUser?.email || user?.email || "user@example.com"
  const avatarUrl = dbUser?.avatarUrl || user?.user_metadata?.avatar_url || user?.user_metadata?.picture || ""
  const initials = displayName ? displayName.charAt(0).toUpperCase() : "U"

  const handleLogout = async () => {
    try {
      await logout()
      navigate("/login")
    } catch (err) {
      console.error("Failed to log out:", err)
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center px-4 md:px-6">
        <Link to="/" className="mr-4 lg:mr-8 flex items-center space-x-2.5 group shrink-0">
          <img src="/finora-logo.png" alt="Finora Logo" className="w-9 h-9 object-contain group-hover:scale-105 transition-transform drop-shadow-md" />
          <span className="font-extrabold text-xl tracking-tight text-foreground">Finora</span>
        </Link>

        {/* Mobile Navigation Drawer Trigger */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <button className="inline-flex items-center justify-center rounded-md font-medium transition-colors hover:bg-muted h-9 w-9 lg:hidden mr-2">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle Menu</span>
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0 flex flex-col bg-background border-r border-border/40">
            <SheetHeader className="p-4 border-b border-border/40 flex flex-row items-center space-x-2.5">
              <img src="/finora-logo.png" alt="Finora Logo" className="w-8 h-8 object-contain" />
              <SheetTitle className="font-extrabold text-lg text-foreground">Finora Navigation</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <div className="space-y-1">
                <div className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                  Core App
                </div>
                {mobileNavItems.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-foreground hover:bg-muted transition-colors"
                  >
                    <item.icon className="h-4 w-4 text-primary" />
                    <span>{item.title}</span>
                  </Link>
                ))}
              </div>

              <div className="space-y-1">
                <div className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-primary/80 flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-primary" />
                  AI Intelligence
                </div>
                {mobileAiItems.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-foreground hover:bg-muted transition-colors"
                  >
                    <item.icon className="h-4 w-4 text-primary" />
                    <span>{item.title}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-border/40">
              <Link
                to="/settings"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-foreground hover:bg-muted transition-colors"
              >
                <Settings className="h-4 w-4 text-muted-foreground" />
                <span>Settings</span>
              </Link>
            </div>
          </SheetContent>
        </Sheet>

        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                type="search"
                placeholder="Search..."
                className="h-10 md:w-[320px] lg:w-[350px] pl-10 bg-muted/30 border-border/50 hover:border-border focus-visible:ring-1 focus-visible:ring-[#635BFF] focus-visible:bg-background transition-all rounded-full"
              />
            </div>
          </div>

          <nav className="flex items-center gap-2">
            <NotificationDropdown />
            <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-muted-foreground hover:text-foreground" asChild>
              <Link to="/settings">
                <Settings className="h-5 w-5" />
                <span className="sr-only">Settings</span>
              </Link>
            </Button>

            <ThemeToggle />
            
            {/* User Profile Avatar with Dropdown Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="rounded-full focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:ring-offset-2 transition-transform hover:scale-105 cursor-pointer ml-1">
                  <Avatar className="h-9 w-9 border border-border/50">
                    {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
                    <AvatarFallback className="bg-[#4F46E5]/10 text-[#4F46E5] font-bold">{initials}</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 shadow-xl border border-border bg-popover">
                <DropdownMenuLabel className="font-normal p-2">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-extrabold text-foreground leading-none">{displayName}</p>
                    <p className="text-xs text-muted-foreground leading-none font-medium truncate">{userEmail}</p>
                  </div>
                </DropdownMenuLabel>
                
                <DropdownMenuSeparator className="my-1" />

                <DropdownMenuItem asChild className="rounded-xl cursor-pointer py-2 px-2.5 text-xs font-semibold">
                  <Link to="/settings" className="flex items-center gap-2 text-foreground">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>Account Settings</span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-1" />

                <DropdownMenuItem 
                  onClick={handleLogout}
                  className="rounded-xl cursor-pointer py-2 px-2.5 text-xs font-bold text-rose-600 dark:text-rose-400 focus:bg-rose-50 dark:focus:bg-rose-950/50 flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4 text-rose-500" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

          </nav>
        </div>
      </div>
    </header>
  )
}

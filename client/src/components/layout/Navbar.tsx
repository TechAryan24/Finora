import { Menu, Search, Bell, Settings } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Bot } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/hooks/useAuth"

export function Navbar() {
  const { user, dbUser, logout } = useAuth()
  const navigate = useNavigate()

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
        <Link to="/" className="mr-8 flex items-center space-x-2 group">
          <div className="bg-[#635BFF] p-1.5 rounded-lg transition-transform group-hover:scale-105 shadow-md shadow-[#635BFF]/30">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <span className="hidden font-bold text-xl sm:inline-block tracking-tight text-foreground">AI Finance</span>
        </Link>

        <button className="inline-flex items-center justify-center rounded-md font-medium transition-colors hover:bg-muted h-9 w-9 md:hidden mr-2">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle Menu</span>
        </button>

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
            <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-muted-foreground hover:text-foreground">
              <Bell className="h-5 w-5" />
              <span className="sr-only">Notifications</span>
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-muted-foreground hover:text-foreground" asChild>
              <Link to="/settings">
                <Settings className="h-5 w-5" />
                <span className="sr-only">Settings</span>
              </Link>
            </Button>

            <ThemeToggle />
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full ml-1 hover:ring-2 hover:ring-[#635BFF]/30 transition-all border border-border/50">
                  <Avatar className="h-9 w-9">
                    {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
                    <AvatarFallback className="bg-[#635BFF]/10 text-[#635BFF] font-bold">{initials}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-semibold leading-none text-foreground">{displayName}</p>
                    <p className="text-xs leading-none text-muted-foreground truncate">
                      {userEmail}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/settings" className="cursor-pointer">Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10" onClick={handleLogout}>
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>
        </div>
      </div>
    </header>
  )
}

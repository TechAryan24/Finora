import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  TrendingUp,
  DollarSign,
  PieChart,
  ShieldCheck,
  CreditCard,
  BellRing,
  Zap
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export interface InsightItem {
  id: number
  title: string
  description: string
  type: "warning" | "success" | "info" | string
  resolved?: boolean
  resolutionText?: string
}

interface TakeActionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  insight: InsightItem | null
  onActionExecuted?: (insightId: number, actionTitle: string) => void
}

export function TakeActionModal({ open, onOpenChange, insight, onActionExecuted }: TakeActionModalProps) {
  const { toast } = useToast()
  const [isProcessing, setIsProcessing] = useState(false)

  if (!insight) return null

  const getCategoryTheme = () => {
    switch (insight.type) {
      case "warning":
        return {
          icon: <AlertTriangle className="h-5 w-5 text-destructive" />,
          badgeClass: "bg-destructive/10 text-destructive border-destructive/20",
          headerTitle: "Budget Adjustment Required",
          accentColor: "border-destructive/30 bg-destructive/5"
        }
      case "success":
        return {
          icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
          badgeClass: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
          headerTitle: "Maximize Savings Opportunity",
          accentColor: "border-emerald-500/30 bg-emerald-500/5"
        }
      default:
        return {
          icon: <Clock className="h-5 w-5 text-primary" />,
          badgeClass: "bg-primary/10 text-primary border-primary/20",
          headerTitle: "Upcoming Bill Action",
          accentColor: "border-primary/30 bg-primary/5"
        }
    }
  }

  const theme = getCategoryTheme()

  const handleExecuteAction = (actionTitle: string, successDescription: string) => {
    setIsProcessing(true)
    setTimeout(() => {
      setIsProcessing(false)
      toast({
        title: `Action Applied: ${actionTitle}`,
        description: successDescription,
      })

      if (onActionExecuted) {
        onActionExecuted(insight.id, actionTitle)
      }
      onOpenChange(false)
    }, 600)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-2xl p-6 bg-background border-border shadow-2xl">
        <DialogHeader className="pb-2">
          <div className="flex items-center justify-between">
            <Badge variant="outline" className={`gap-1.5 px-3 py-1 font-semibold text-xs rounded-full ${theme.badgeClass}`}>
              {theme.icon}
              {theme.headerTitle}
            </Badge>
            <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> Gemini Recommendation
            </span>
          </div>
          <DialogTitle className="text-xl font-bold tracking-tight mt-3">
            {insight.title}
          </DialogTitle>
          <DialogDescription className="text-sm font-medium text-foreground/80 leading-relaxed pt-1">
            {insight.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-amber-500" /> Recommended Actions (Select One)
          </div>

          {/* ACTIONS FOR BUDGET ALERTS */}
          {insight.type === "warning" && (
            <div className="space-y-3">
              <button
                onClick={() => handleExecuteAction(
                  "Increase Budget",
                  "Groceries budget limit increased by $50 to prevent further overspend alerts."
                )}
                disabled={isProcessing}
                className="w-full text-left p-4 rounded-xl border border-border/80 bg-card hover:bg-primary/5 hover:border-primary/50 transition-all group flex items-start gap-3 shadow-sm"
              >
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary group-hover:scale-105 transition-transform">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                      Increase Groceries Budget Limit (+ $50)
                    </p>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary transition-all" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Adjusts monthly Groceries target from $400 to $450 to accommodate recent spending.
                  </p>
                </div>
              </button>

              <button
                onClick={() => handleExecuteAction(
                  "Reallocate Funds",
                  "Transferred $20 budget allocation from Entertainment to Groceries successfully."
                )}
                disabled={isProcessing}
                className="w-full text-left p-4 rounded-xl border border-border/80 bg-card hover:bg-emerald-500/5 hover:border-emerald-500/50 transition-all group flex items-start gap-3 shadow-sm"
              >
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 group-hover:scale-105 transition-transform">
                  <PieChart className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-foreground group-hover:text-emerald-600 transition-colors">
                      Reallocate $20 from Entertainment Category
                    </p>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-emerald-600 transition-all" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Covers the $20 overspend using surplus funds from Entertainment without changing your total budget.
                  </p>
                </div>
              </button>

              <button
                onClick={() => handleExecuteAction(
                  "Set Daily Spend Cap Alert",
                  "Daily alert set: Finora will notify you if grocery spending exceeds $15/day."
                )}
                disabled={isProcessing}
                className="w-full text-left p-4 rounded-xl border border-border/80 bg-card hover:bg-amber-500/5 hover:border-amber-500/50 transition-all group flex items-start gap-3 shadow-sm"
              >
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 group-hover:scale-105 transition-transform">
                  <BellRing className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-foreground group-hover:text-amber-600 transition-colors">
                      Enable Daily Spending Warning Notification
                    </p>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-amber-600 transition-all" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Sends push & email alert when grocery purchases exceed $15 on any single day.
                  </p>
                </div>
              </button>
            </div>
          )}

          {/* ACTIONS FOR SAVINGS OPPORTUNITY */}
          {insight.type === "success" && (
            <div className="space-y-3">
              <button
                onClick={() => handleExecuteAction(
                  "Transfer to High-Yield Savings",
                  "Transferred $155.00 to High-Yield Emergency Savings Vault (4.5% APY)."
                )}
                disabled={isProcessing}
                className="w-full text-left p-4 rounded-xl border border-border/80 bg-card hover:bg-emerald-500/5 hover:border-emerald-500/50 transition-all group flex items-start gap-3 shadow-sm"
              >
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 group-hover:scale-105 transition-transform">
                  <DollarSign className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-foreground group-hover:text-emerald-600 transition-colors">
                      Deposit $155 Savings into High-Yield Vault (4.5% APY)
                    </p>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-emerald-600 transition-all" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Locks in your Food & Dining savings into your primary savings vault to earn interest.
                  </p>
                </div>
              </button>

              <button
                onClick={() => handleExecuteAction(
                  "Create Auto-Save Rule",
                  "Smart rule created: 50% of monthly underspend will now auto-transfer to Savings."
                )}
                disabled={isProcessing}
                className="w-full text-left p-4 rounded-xl border border-border/80 bg-card hover:bg-primary/5 hover:border-primary/50 transition-all group flex items-start gap-3 shadow-sm"
              >
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary group-hover:scale-105 transition-transform">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                      Enable Automated Monthly Savings Sweep (50%)
                    </p>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary transition-all" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Automatically sweeps half of any end-of-month budget savings straight to investment account.
                  </p>
                </div>
              </button>
            </div>
          )}

          {/* ACTIONS FOR UPCOMING BILL */}
          {insight.type !== "warning" && insight.type !== "success" && (
            <div className="space-y-3">
              <button
                onClick={() => handleExecuteAction(
                  "Pay Netflix Bill Now",
                  "Payment of $14.99 for Netflix processed via Chase Freedom Visa (****4321)."
                )}
                disabled={isProcessing}
                className="w-full text-left p-4 rounded-xl border border-border/80 bg-card hover:bg-primary/5 hover:border-primary/50 transition-all group flex items-start gap-3 shadow-sm"
              >
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary group-hover:scale-105 transition-transform">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                      Pay Netflix Bill ($14.99) Immediately
                    </p>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary transition-all" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Pre-authorizes payment today via default linked checking account.
                  </p>
                </div>
              </button>

              <button
                onClick={() => handleExecuteAction(
                  "Enable Smart Auto-Pay",
                  "Auto-pay scheduled: Bill will automatically pay 1 day before due date."
                )}
                disabled={isProcessing}
                className="w-full text-left p-4 rounded-xl border border-border/80 bg-card hover:bg-emerald-500/5 hover:border-emerald-500/50 transition-all group flex items-start gap-3 shadow-sm"
              >
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-foreground group-hover:text-emerald-600 transition-colors">
                      Enable Finora Auto-Pay (1 Day Before Due)
                    </p>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-emerald-600 transition-all" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Ensures bill is paid automatically before due date to avoid late fees.
                  </p>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 flex justify-end">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl font-semibold text-xs">
            Dismiss
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

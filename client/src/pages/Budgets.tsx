import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { mockBudgets } from "@/lib/mock-data"
import { PlusCircle, Target } from "lucide-react"

export default function Budgets() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Budgets</h2>
        <Button className="gap-2">
          <PlusCircle className="h-4 w-4" /> Create Budget
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {mockBudgets.map((budget) => {
          const percent = Math.min(Math.round((budget.spent / budget.limit) * 100), 100)
          const isWarning = percent >= 80
          const isDanger = percent >= 100
          
          let progressColor = "bg-primary"
          if (isDanger) progressColor = "bg-destructive"
          else if (isWarning) progressColor = "bg-warning"

          return (
            <Card key={budget.id}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="space-y-1">
                  <CardTitle className="text-xl">{budget.category}</CardTitle>
                  <CardDescription>${budget.limit} monthly limit</CardDescription>
                </div>
                <div className="p-2 bg-primary/10 rounded-full">
                  <Target className="h-5 w-5 text-primary" />
                </div>
              </CardHeader>
              <CardContent className="mt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">${budget.spent} spent</span>
                  <span className="text-muted-foreground">${budget.limit - budget.spent} remaining</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${progressColor} transition-all duration-500`} 
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">{percent}% of limit reached</p>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

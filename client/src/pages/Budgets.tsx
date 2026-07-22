// @ts-nocheck
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { mockBudgets } from "@/lib/mock-data"
import { PlusCircle, Target, ArrowRight } from "lucide-react"
import { motion } from "framer-motion"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
}

const item = {
  hidden: { opacity: 0, scale: 0.95, y: 15 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
}

export default function Budgets() {
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<any>(null)

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-8">
      <motion.div variants={item} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Budgets</h2>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Keep your spending in check with custom limits.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="gap-2 shadow-md hover:shadow-lg transition-all rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90">
          <PlusCircle className="h-4 w-4" /> Create Budget
        </Button>
      </motion.div>

      <motion.div variants={item} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {mockBudgets.map((budget) => {
          const percent = Math.min(Math.round((budget.spent / budget.limit) * 100), 100)
          const isWarning = percent >= 80
          const isDanger = percent >= 100
          
          let progressColor = "bg-primary"
          if (isDanger) progressColor = "bg-destructive"
          else if (isWarning) progressColor = "bg-warning"

          return (
            <Card key={budget.id} className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group border-border/60 bg-background rounded-2xl">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="space-y-1">
                  <CardTitle className="text-lg font-bold">{budget.category}</CardTitle>
                  <CardDescription className="font-medium text-xs text-muted-foreground">${budget.limit} monthly limit</CardDescription>
                </div>
                <div className={`p-2.5 rounded-full transition-colors ${
                  isDanger ? 'bg-destructive/10 text-destructive' : 
                  isWarning ? 'bg-warning/10 text-warning' : 
                  'bg-primary/10 text-primary'
                }`}>
                  <Target className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent className="mt-4">
                <div className="flex justify-between text-sm mb-2 font-bold tracking-tight">
                  <span className={isDanger ? "text-destructive" : "text-foreground"}>${budget.spent} spent</span>
                  <span className="text-muted-foreground font-medium">${budget.limit - budget.spent} remaining</span>
                </div>
                <div className="h-2 w-full bg-secondary/50 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                    className={`h-full ${progressColor}`} 
                  />
                </div>
                <div className="flex items-center justify-between mt-3">
                  <p className="text-[11px] text-muted-foreground font-semibold">{percent}% of limit reached</p>
                  <Button onClick={() => setEditingBudget(budget)} variant="link" className="p-0 h-auto text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity text-primary">
                    Edit <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}

        {/* Empty State / Add New Budget */}
        <Card onClick={() => setIsCreateOpen(true)} className="border-dashed border-2 hover:border-primary/50 transition-colors cursor-pointer flex flex-col items-center justify-center min-h-[220px] text-muted-foreground hover:text-foreground group bg-muted/10 rounded-2xl">
          <div className="p-4 rounded-full border border-border group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors mb-4 bg-background">
            <PlusCircle className="h-6 w-6 transition-colors" />
          </div>
          <p className="font-bold">Create a new budget category</p>
        </Card>
      </motion.div>

      {/* Create Budget Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Create Budget</DialogTitle>
            <DialogDescription>
              Set a monthly spending limit for a specific category.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <Select>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="food">Food & Dining</SelectItem>
                  <SelectItem value="groceries">Groceries</SelectItem>
                  <SelectItem value="transportation">Transportation</SelectItem>
                  <SelectItem value="entertainment">Entertainment</SelectItem>
                  <SelectItem value="shopping">Shopping</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="limit">Monthly Limit ($)</Label>
              <Input id="limit" type="number" placeholder="500.00" className="rounded-xl" />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setIsCreateOpen(false)} className="rounded-xl font-bold w-full">Create Budget</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Budget Dialog */}
      <Dialog open={!!editingBudget} onOpenChange={(open) => !open && setEditingBudget(null)}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Edit Budget</DialogTitle>
            <DialogDescription>
              Update your spending limit for {editingBudget?.category}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-category">Category</Label>
              <Input id="edit-category" value={editingBudget?.category || ''} readOnly className="rounded-xl bg-muted/50" />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-limit">Monthly Limit ($)</Label>
              <Input id="edit-limit" type="number" defaultValue={editingBudget?.limit || ''} className="rounded-xl" />
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button onClick={() => setEditingBudget(null)} variant="destructive" className="rounded-xl font-bold w-full sm:w-auto">Delete</Button>
            <Button onClick={() => setEditingBudget(null)} className="rounded-xl font-bold w-full">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </motion.div>
  )
}

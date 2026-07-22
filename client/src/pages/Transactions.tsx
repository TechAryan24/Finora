// @ts-nocheck
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { mockTransactions, mockAccounts } from "@/lib/mock-data"
import { Download, Filter, Search, FileX2 } from "lucide-react"
import { motion } from "framer-motion"

const getCategoryColor = (category: string) => {
  switch(category) {
    case 'Food & Dining': return 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400'
    case 'Groceries': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
    case 'Income': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
    case 'Entertainment': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
    case 'Transfer': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
    default: return 'bg-secondary text-secondary-foreground'
  }
}

export default function Transactions() {
  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Transactions</h2>
          <p className="text-muted-foreground mt-1 text-sm font-medium">View and search through your financial history.</p>
        </div>
        <Button variant="outline" className="gap-2 shadow-sm hover:shadow transition-all bg-background rounded-xl font-semibold">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="flex items-center gap-3 bg-card p-2 rounded-2xl border border-border/60 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search transactions by description, category, or amount..." 
            className="pl-9 bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm font-medium h-10" 
          />
        </div>
        <div className="h-6 w-px bg-border/50 hidden sm:block" />
        <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground font-semibold rounded-xl">
          <Filter className="h-4 w-4" /> <span className="hidden sm:inline">Filter</span>
        </Button>
      </div>

      <div className="rounded-2xl border border-border/60 bg-card overflow-hidden shadow-sm">
        <div className="relative w-full overflow-auto max-h-[600px]">
          <Table>
            <TableHeader className="bg-muted/30 sticky top-0 z-10 backdrop-blur-sm">
              <TableRow className="hover:bg-transparent border-b-border/60">
                <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground w-[120px] h-12">Date</TableHead>
                <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground h-12">Description</TableHead>
                <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground hidden md:table-cell h-12">Category</TableHead>
                <TableHead className="font-semibold text-xs tracking-wider uppercase text-muted-foreground hidden sm:table-cell h-12">Account</TableHead>
                <TableHead className="text-right font-semibold text-xs tracking-wider uppercase text-muted-foreground h-12">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
                {mockTransactions.length > 0 ? mockTransactions.map((tx, index) => {
                  const account = mockAccounts.find(a => a.id === tx.accountId)
                  return (
                    <motion.tr 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03, type: "spring", stiffness: 300, damping: 24 }}
                      key={tx.id} 
                      className="group hover:bg-muted/30 transition-colors border-b-border/40 last:border-0"
                    >
                      <TableCell className="font-medium text-xs text-muted-foreground">{tx.date}</TableCell>
                      <TableCell className="font-bold text-sm text-foreground">{tx.description}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${getCategoryColor(tx.category)}`}>
                          {tx.category}
                        </span>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm font-medium text-muted-foreground">{account?.name || "Unknown"}</TableCell>
                      <TableCell className={`text-right font-bold tracking-tight text-sm ${tx.amount > 0 ? 'text-emerald-500' : 'text-foreground'}`}>
                        {tx.amount > 0 ? '+' : ''}${Math.abs(tx.amount).toFixed(2)}
                      </TableCell>
                    </motion.tr>
                  )
                }) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-64 text-center">
                      <div className="flex flex-col items-center justify-center text-muted-foreground space-y-3">
                        <div className="p-4 rounded-full bg-muted/50 border border-border">
                          <FileX2 className="h-8 w-8 text-muted-foreground/50" />
                        </div>
                        <p className="text-lg font-bold text-foreground">No transactions found</p>
                        <p className="text-sm font-medium">Try adjusting your filters or search query.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}

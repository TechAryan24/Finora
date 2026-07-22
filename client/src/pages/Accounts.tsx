// @ts-nocheck
import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { mockAccounts, mockTransactions } from "@/lib/mock-data"
import { Plus, Wallet, ArrowRight, Building2, CreditCard, ArrowRightLeft, Link as LinkIcon } from "lucide-react"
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
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
}

export default function Accounts() {
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false)
  const [viewTransactionsAccountId, setViewTransactionsAccountId] = useState<string | null>(null)

  const getIcon = (type: string) => {
    switch(type) {
      case 'Checking': return <Building2 className="h-5 w-5 text-emerald-500" />
      case 'Savings': return <Wallet className="h-5 w-5 text-emerald-500" />
      default: return <CreditCard className="h-5 w-5 text-purple-500" />
    }
  }

  const getBg = (type: string) => {
    switch(type) {
      case 'Checking': return "bg-emerald-500/10"
      case 'Savings': return "bg-emerald-500/10"
      default: return "bg-purple-500/10"
    }
  }

  const selectedAccount = mockAccounts.find(a => a.id === viewTransactionsAccountId)
  const accountTransactions = mockTransactions.filter(t => t.accountId === viewTransactionsAccountId)

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-8">
      <motion.div variants={item} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Accounts</h2>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Manage your connected bank accounts and credit cards.</p>
        </div>
        <Button onClick={() => setIsAddAccountOpen(true)} className="gap-2 shadow-md hover:shadow-lg transition-all rounded-xl font-bold">
          <Plus className="h-4 w-4" /> Add Account
        </Button>
      </motion.div>

      <motion.div variants={item} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {mockAccounts.map((account) => (
          <Card key={account.id} className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col group border-border/60 rounded-2xl overflow-hidden bg-background">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-lg font-bold">{account.name}</CardTitle>
                <CardDescription className="font-medium text-xs text-muted-foreground">{account.type}</CardDescription>
              </div>
              <div className={`p-2.5 rounded-full ${getBg(account.type)}`}>
                {getIcon(account.type)}
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="text-3xl font-extrabold mt-4 tracking-tight">
                ${account.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-2 font-medium">Available Balance</p>
            </CardContent>
            <CardFooter className="pt-4 border-t border-border/40">
              <Button 
                onClick={() => setViewTransactionsAccountId(account.id)}
                variant="ghost" 
                className="text-sm font-semibold hover:bg-muted/50 transition-colors text-primary h-auto p-2 px-3 ml-[-12px]">
                View Transactions <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </CardFooter>
          </Card>
        ))}
        
        {/* Empty State / Add New Card */}
        <Card onClick={() => setIsAddAccountOpen(true)} className="border-dashed border-2 hover:border-primary/50 transition-colors cursor-pointer flex flex-col items-center justify-center min-h-[250px] text-muted-foreground hover:text-foreground group rounded-2xl bg-muted/10">
          <div className="p-4 rounded-full border border-border group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors mb-4 bg-background">
            <Plus className="h-6 w-6 transition-colors" />
          </div>
          <p className="font-bold">Connect New Account</p>
          <p className="text-xs text-center px-6 mt-2 opacity-70 font-medium">Sync with over 10,000 financial institutions securely.</p>
        </Card>
      </motion.div>

      {/* Add Account Dialog */}
      <Dialog open={isAddAccountOpen} onOpenChange={setIsAddAccountOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Add New Account</DialogTitle>
            <DialogDescription>
              Connect your bank account securely or add a manual account.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Button variant="outline" className="w-full justify-start h-12 rounded-xl font-semibold gap-3 border-primary/20 hover:bg-primary/5 text-primary hover:text-primary">
              <LinkIcon className="h-5 w-5" />
              Connect Securely via Plaid
            </Button>
            
            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or add manually</span>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="name">Account Name</Label>
              <Input id="name" placeholder="e.g. Chase Checking" className="rounded-xl" />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="type">Account Type</Label>
              <Select>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="checking">Checking</SelectItem>
                  <SelectItem value="savings">Savings</SelectItem>
                  <SelectItem value="credit">Credit Card</SelectItem>
                  <SelectItem value="investment">Investment</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="balance">Initial Balance ($)</Label>
              <Input id="balance" type="number" placeholder="0.00" className="rounded-xl" />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setIsAddAccountOpen(false)} className="rounded-xl font-bold w-full">Save Account</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Transactions Dialog */}
      <Dialog open={!!viewTransactionsAccountId} onOpenChange={(open) => !open && setViewTransactionsAccountId(null)}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Recent Transactions</DialogTitle>
            <DialogDescription>
              {selectedAccount?.name} ({selectedAccount?.type})
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {accountTransactions.length > 0 ? (
              <div className="space-y-4">
                {accountTransactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 rounded-xl border border-border/50 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-muted">
                        <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{tx.description}</p>
                        <p className="text-xs text-muted-foreground">{tx.date} • {tx.category}</p>
                      </div>
                    </div>
                    <div className={`font-bold ${tx.amount > 0 ? 'text-emerald-500' : 'text-foreground'}`}>
                      {tx.amount > 0 ? '+' : ''}${Math.abs(tx.amount).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p className="font-semibold text-foreground">No recent transactions</p>
                <p className="text-sm">This account hasn't had any activity recently.</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}

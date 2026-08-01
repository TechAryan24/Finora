// @ts-nocheck
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Wallet, ArrowRight, Building2, CreditCard, ArrowRightLeft, Link as LinkIcon, Loader2 } from "lucide-react"
import { Loader } from "@/components/ui/Loader"
import { motion } from "framer-motion"
import { accountService, type Account } from "@/services/accountService"
import { transactionService, type Transaction } from "@/services/transactionService"
import { useCurrency } from "@/context/CurrencyContext"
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
  const navigate = useNavigate()
  const { format, convertToBase, currencyInfo } = useCurrency()
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [formLoading, setFormLoading] = useState(false)
  const [viewTransactionsAccountId, setViewTransactionsAccountId] = useState<string | null>(null)

  // Form states
  const [name, setName] = useState('')
  const [type, setType] = useState('CHECKING')
  const [balance, setBalance] = useState('')

  useEffect(() => {
    fetchData()
    const handleRefresh = () => fetchData()
    window.addEventListener('financialDataChanged', handleRefresh)
    return () => window.removeEventListener('financialDataChanged', handleRefresh)
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [accountsData, txData] = await Promise.all([
        accountService.getAccounts(),
        transactionService.getTransactions()
      ])
      setAccounts(Array.isArray(accountsData) ? accountsData : [])
      setTransactions(Array.isArray(txData) ? txData : (txData?.data || []))
    } catch (error) {
      console.error("Failed to fetch accounts data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAccount = async () => {
    if (!name || !type || !balance) return;
    try {
      setFormLoading(true)
      const balanceInUSD = convertToBase(parseFloat(balance))
      await accountService.createAccount({
        name,
        type: type as any,
        openingBalance: balanceInUSD
      })
      await fetchData() // Refresh data
      setIsAddAccountOpen(false)
      // Reset form
      setName('')
      setBalance('')
    } catch (error) {
      console.error("Failed to create account:", error)
    } finally {
      setFormLoading(false)
    }
  }

  const selectedAccount = Array.isArray(accounts) ? accounts.find(a => a.id === viewTransactionsAccountId) : null
  const accountTransactions = Array.isArray(transactions) ? transactions.filter(t => t.accountId === viewTransactionsAccountId) : []

  if (loading) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center gap-4">
        <Loader size={40} />
        <p className="text-xs font-bold text-muted-foreground animate-pulse">Fetching account balances & database details...</p>
      </div>
    )
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-8">
      <motion.div variants={item} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Accounts</h2>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Manage your connected bank accounts and credit cards.</p>
        </div>
        <Button onClick={() => setIsAddAccountOpen(true)} className="gap-2 shadow-md hover:shadow-lg transition-all rounded-xl font-bold w-full sm:w-auto">
          <Plus className="h-4 w-4" /> Add Account
        </Button>
      </motion.div>

      <motion.div variants={item} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {accounts.map((account) => (
          <Card key={account.id} className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col group border-border/60 rounded-2xl overflow-hidden bg-background">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-lg font-bold">{account.name}</CardTitle>
                <CardDescription className="font-medium text-xs text-muted-foreground">{account.type}</CardDescription>
              </div>
              <div className={`p-2.5 rounded-full ${account.type === 'CHECKING' || account.type === 'SAVINGS' ? 'bg-emerald-500/10' : 'bg-purple-500/10'}`}>
                {account.type === 'CHECKING' ? <Building2 className="h-5 w-5 text-emerald-500" /> : account.type === 'SAVINGS' ? <Wallet className="h-5 w-5 text-emerald-500" /> : <CreditCard className="h-5 w-5 text-purple-500" />}
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="text-3xl font-extrabold mt-4 tracking-tight">
                {format(account.currentBalance)}
              </div>
              <p className="text-xs text-muted-foreground mt-2 font-medium">Available Balance</p>
            </CardContent>
            <CardFooter className="pt-4 border-t border-border/40">
              <Button 
                onClick={() => navigate(`/accounts/${account.id}/transactions`)}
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
        <DialogContent className="w-[92vw] sm:max-w-[425px] rounded-2xl p-4 sm:p-6">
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
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Chase Checking" className="rounded-xl" />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="type">Account Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CHECKING">Checking</SelectItem>
                  <SelectItem value="SAVINGS">Savings</SelectItem>
                  <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                  <SelectItem value="WALLET">Wallet</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="balance">Initial Balance ({currencyInfo.symbol} {currencyInfo.code})</Label>
              <Input id="balance" value={balance} onChange={(e) => setBalance(e.target.value)} type="number" placeholder="0.00" className="rounded-xl" />
            </div>
          </div>
          <DialogFooter>
            <Button disabled={formLoading} onClick={handleCreateAccount} className="rounded-xl font-bold w-full">
              {formLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Save Account
            </Button>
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
                        <p className="text-sm font-bold">{tx.description || tx.type}</p>
                        <p className="text-xs text-muted-foreground">{new Date(tx.date).toLocaleDateString()} • {tx.type}</p>
                      </div>
                    </div>
                    <div className={`font-bold ${tx.type === 'INCOME' || tx.amount > 0 ? 'text-emerald-500' : 'text-foreground'}`}>
                      {format(tx.amount)}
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

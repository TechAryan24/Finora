export const mockUser = {
  id: "user_1",
  name: "John Doe",
  email: "john.doe@example.com",
  avatar: "https://github.com/shadcn.png",
}

export const mockAccounts = [
  { id: "acc_1", name: "Main Checking", type: "Checking", balance: 5432.50 },
  { id: "acc_2", name: "Savings", type: "Savings", balance: 12500.00 },
  { id: "acc_3", name: "Credit Card", type: "Credit", balance: -850.25 },
]

export const mockTransactions = [
  { id: "tx_1", accountId: "acc_1", date: "2023-10-25", amount: -45.00, category: "Food & Dining", description: "Starbucks" },
  { id: "tx_2", accountId: "acc_1", date: "2023-10-24", amount: -120.50, category: "Groceries", description: "Whole Foods" },
  { id: "tx_3", accountId: "acc_1", date: "2023-10-22", amount: 3500.00, category: "Income", description: "Salary" },
  { id: "tx_4", accountId: "acc_3", date: "2023-10-21", amount: -54.99, category: "Entertainment", description: "Netflix" },
  { id: "tx_5", accountId: "acc_2", date: "2023-10-20", amount: 500.00, category: "Transfer", description: "To Savings" },
]

export const mockBudgets = [
  { id: "bdg_1", category: "Food & Dining", limit: 500, spent: 345 },
  { id: "bdg_2", category: "Groceries", limit: 400, spent: 420 },
  { id: "bdg_3", category: "Entertainment", limit: 150, spent: 54 },
]

export const mockAIInsights = [
  { id: "ins_1", type: "warning", title: "Budget Alert", description: "You have exceeded your Groceries budget by $20 this month." },
  { id: "ins_2", type: "success", title: "Savings Opportunity", description: "You saved $155 on Food & Dining compared to last month." },
  { id: "ins_3", type: "info", title: "Upcoming Bill", description: "Your Netflix subscription ($54.99) is due in 3 days." },
]

import { ThemeProvider } from "@/components/theme-provider"
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom"
import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { PageContainer } from "@/components/layout/PageContainer"
import { Toaster } from "@/components/ui/toaster"

// Pages
import Home from "@/pages/Home"
import Login from "@/pages/Login"
import Register from "@/pages/Register"
import Dashboard from "@/pages/Dashboard"
import Accounts from "@/pages/Accounts"
import Transactions from "@/pages/Transactions"
import Budgets from "@/pages/Budgets"
import Reports from "@/pages/Reports"
import AIInsights from "@/pages/AIInsights"
import VoiceExpense from "@/pages/VoiceExpense"
import PatternAnalyzer from "@/pages/PatternAnalyzer"
import SpendingForecast from "@/pages/SpendingForecast"
import HealthScore from "@/pages/HealthScore"
import FinancialCopilot from "@/pages/FinancialCopilot"
import Settings from "@/pages/Settings"
import NotFound from "@/pages/NotFound"

// A layout specifically for protected/dashboard routes
function ProtectedLayout() {
  return (
    <DashboardLayout>
      <PageContainer>
        <Outlet />
      </PageContainer>
    </DashboardLayout>
  )
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes (Dashboard) */}
          <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/accounts" element={<Accounts />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/ai-insights" element={<AIInsights />} />
            <Route path="/voice-expense" element={<VoiceExpense />} />
            <Route path="/spending-pattern" element={<PatternAnalyzer />} />
            <Route path="/spending-forecast" element={<SpendingForecast />} />
            <Route path="/health-score" element={<HealthScore />} />
            <Route path="/financial-copilot" element={<FinancialCopilot />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App

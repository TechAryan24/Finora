import { ThemeProvider } from "@/components/theme-provider"
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom"
import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { PageContainer } from "@/components/layout/PageContainer"
import { Toaster } from "@/components/ui/toaster"
import { CurrencyProvider } from "@/context/CurrencyContext"

// Auth Guard
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"

// Pages
import Home from "@/pages/Home"
import Login from "@/pages/Login"
import Register from "@/pages/Register"
import ForgotPassword from "@/pages/ForgotPassword"
import ResetPassword from "@/pages/ResetPassword"
import Dashboard from "@/pages/Dashboard"
import Accounts from "@/pages/Accounts"
import Transactions from "@/pages/Transactions"
import Budgets from "@/pages/Budgets"
import Reports from "@/pages/Reports"
import AIInsights from "@/pages/AIInsights"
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
    <CurrencyProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected Routes (Requires Active Supabase Session) */}
            <Route element={<ProtectedRoute />}>
              <Route element={<ProtectedLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/accounts" element={<Accounts />} />
                <Route path="/accounts/:accountId/transactions" element={<Transactions />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/budgets" element={<Budgets />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/ai-insights" element={<AIInsights />} />
                <Route path="/spending-forecast" element={<SpendingForecast />} />
                <Route path="/health-score" element={<HealthScore />} />
                <Route path="/financial-copilot" element={<FinancialCopilot />} />
                <Route path="/settings" element={<Settings />} />
              </Route>
            </Route>


            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster />
        </BrowserRouter>
      </ThemeProvider>
    </CurrencyProvider>
  )
}

export default App

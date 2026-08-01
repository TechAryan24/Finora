// @ts-nocheck
import React, { createContext, useContext, useEffect, useState } from "react"
import type { User, Session } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase"
import { authService, type LoginCredentials, type RegisterCredentials } from "@/services/authService"
import { apiClient } from "@/services/apiClient"

interface UserPreferences {
  theme?: string
  accentColor?: string
  enableCopilot?: boolean
  enableVoiceLogging?: boolean
  enableForecast?: boolean
  enableHealthScore?: boolean
  aiResponseStyle?: string
  budgetAlerts?: boolean
  weeklySummary?: boolean
  largeExpenseAlerts?: boolean
  monthlyAIReport?: boolean
}

interface DbUser {
  id: string
  email: string
  name?: string
  avatarUrl?: string
  currency?: string
  timeZone?: string
  role: "USER" | "ADMIN"
  isEmailVerified: boolean
  preferences?: UserPreferences
}

interface AuthContextType {
  user: User | null
  dbUser: DbUser | null
  session: Session | null
  loading: boolean
  isAuthenticated: boolean
  currencySymbol: string
  updateCurrencySymbol: (symbol: string) => void
  loginWithEmail: (credentials: LoginCredentials) => Promise<any>
  registerWithEmail: (credentials: RegisterCredentials) => Promise<any>
  loginWithGoogle: () => Promise<any>
  logout: () => Promise<void>
  syncUserWithBackend: () => Promise<any>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [dbUser, setDbUser] = useState<DbUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [currencySymbol, setCurrencySymbol] = useState<string>(() => {
    return localStorage.getItem("finora_currency") || "₹"
  })

  const updateCurrencySymbol = (symbol: string) => {
    if (!symbol) return
    setCurrencySymbol(symbol)
    localStorage.setItem("finora_currency", symbol)
  }

  // Sync user profile with Express Backend & Prisma PostgreSQL database
  const syncUserWithBackend = async () => {
    try {
      const res = await apiClient.get("/user/profile")
      if (res.data?.user) {
        setDbUser(res.data.user)
        if (res.data.user.currency) {
          updateCurrencySymbol(res.data.user.currency)
        }
        if (res.data.user.preferences?.accentColor) {
          const accent = res.data.user.preferences.accentColor
          document.documentElement.setAttribute("data-accent", accent)
          localStorage.setItem("finora_accent_color", accent)
        }
      }
      return res.data?.user
    } catch (err) {
      console.warn("Backend user sync warning:", err)
    }
  }

  useEffect(() => {
    // Apply saved accent color on initial mount
    const savedAccent = localStorage.getItem("finora_accent_color") || "purple"
    document.documentElement.setAttribute("data-accent", savedAccent)

    // 1. Fetch initial session on application load
    async function initializeAuth() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        setSession(session)
        setUser(session?.user ?? null)
        
        if (session) {
          await syncUserWithBackend()
        }
      } catch (error) {
        console.error("Error initializing AuthContext session:", error)
      } finally {
        setLoading(false)
      }
    }

    initializeAuth()

    // 2. Subscribe to real-time auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)

      if (session) {
        await syncUserWithBackend()
      } else {
        setDbUser(null)
      }

      setLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const loginWithEmail = async (credentials: LoginCredentials) => {
    const res = await authService.loginWithEmail(credentials)
    if (res?.data?.session) {
      await syncUserWithBackend()
    }
    return res
  }

  const registerWithEmail = async (credentials: RegisterCredentials) => {
    const res = await authService.registerWithEmail(credentials)
    if (res?.data?.session) {
      await syncUserWithBackend()
    }
    return res
  }

  const loginWithGoogle = async () => {
    return authService.loginWithGoogle()
  }

  const logout = async () => {
    await authService.logout()
    setUser(null)
    setDbUser(null)
    setSession(null)
  }

  const value: AuthContextType = {
    user,
    dbUser,
    session,
    loading,
    isAuthenticated: !!user,
    currencySymbol,
    updateCurrencySymbol,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    logout,
    syncUserWithBackend,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export const useCurrency = () => {
  const { currencySymbol, updateCurrencySymbol } = useAuth()
  return {
    currencySymbol: currencySymbol || "₹",
    updateCurrencySymbol,
    formatAmount: (amount: number) => {
      const symbol = currencySymbol || "₹"
      return `${symbol}${Math.abs(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    }
  }
}

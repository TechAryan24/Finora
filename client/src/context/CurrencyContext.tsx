import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react"
import type { CurrencyInfo, CurrencyContextType } from "@/types/currencyTypes"
import { currencyService, DEFAULT_CURRENCIES } from "@/services/currencyService"
import { settingsService } from "@/services/settingsService"
import { useAuth } from "@/context/AuthContext"

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined)

const FALLBACK_RATES: Record<string, number> = {
  USD: 1.0,
  INR: 86.4,
  EUR: 0.92,
  GBP: 0.78,
  JPY: 154.2,
  AUD: 1.52,
  CAD: 1.38,
  AED: 3.67,
  SGD: 1.35,
  CHF: 0.88,
}

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { dbUser, syncUserWithBackend } = useAuth()

  // 1. Initial preferred currency state
  const [preferredCurrency, setPreferredCurrencyState] = useState<string>(() => {
    return localStorage.getItem("finora_preferred_currency") || "INR"
  })

  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>(() => {
    const cached = localStorage.getItem("finora_exchange_rates")
    if (cached) {
      try { return JSON.parse(cached) } catch (_) {}
    }
    return FALLBACK_RATES
  })

  const [supportedCurrencies, setSupportedCurrencies] = useState<CurrencyInfo[]>(DEFAULT_CURRENCIES)
  const [loading, setLoading] = useState<boolean>(true)

  // Sync with user's db preference if logged in
  useEffect(() => {
    if (dbUser?.currency) {
      // Map symbol or code to valid currency code
      const matched = DEFAULT_CURRENCIES.find(c => c.code === dbUser.currency || c.symbol === dbUser.currency)
      const code = matched ? matched.code : dbUser.currency.length === 3 ? dbUser.currency : "INR"
      setPreferredCurrencyState(code)
      localStorage.setItem("finora_preferred_currency", code)
    }
  }, [dbUser])

  // Fetch exchange rates and supported currencies on load
  useEffect(() => {
    async function loadCurrencyData() {
      try {
        setLoading(true)
        const [ratesRes, currsRes] = await Promise.all([
          currencyService.getExchangeRates().catch(() => null),
          currencyService.getSupportedCurrencies().catch(() => DEFAULT_CURRENCIES),
        ])

        if (ratesRes?.rates) {
          setExchangeRates(ratesRes.rates)
          localStorage.setItem("finora_exchange_rates", JSON.stringify(ratesRes.rates))
        }

        if (currsRes && currsRes.length > 0) {
          setSupportedCurrencies(currsRes)
        }
      } catch (err) {
        console.warn("Failed to load currency data:", err)
      } finally {
        setLoading(false)
      }
    }

    loadCurrencyData()
  }, [])

  // Find active currency metadata
  const currencyInfo = useMemo(() => {
    return (
      supportedCurrencies.find((c) => c.code === preferredCurrency) ||
      DEFAULT_CURRENCIES.find((c) => c.code === preferredCurrency) || {
        code: preferredCurrency,
        symbol: preferredCurrency === "INR" ? "₹" : preferredCurrency === "USD" ? "$" : "₹",
        name: preferredCurrency,
        flag: "🌐",
      }
    )
  }, [preferredCurrency, supportedCurrencies])

  /**
   * Return amount directly without floating-point conversion scale distortion
   */
  const convert = useCallback(
    (amount: number): number => {
      if (typeof amount !== "number" || isNaN(amount)) return 0
      return Math.round(amount * 100) / 100
    },
    []
  )

  /**
   * Store raw user amount directly without dividing by dynamic exchange rates
   */
  const convertToBase = useCallback(
    (userAmount: number): number => {
      if (typeof userAmount !== "number" || isNaN(userAmount)) return 0
      return Math.round(userAmount * 100) / 100
    },
    []
  )

  /**
   * Convert an amount from any currency code to user's preferred currency
   */
  const convertFromCurrency = useCallback(
    (amount: number, fromCurrencyCode: string): number => {
      if (typeof amount !== "number" || isNaN(amount)) return 0
      if (fromCurrencyCode === preferredCurrency) return amount
      const fromRate = exchangeRates[fromCurrencyCode] || 1
      const toRate = exchangeRates[preferredCurrency] || 1
      const usdAmount = amount / fromRate
      return usdAmount * toRate
    },
    [preferredCurrency, exchangeRates]
  )

  /**
   * Format an amount in USD base currency directly into user's preferred currency with symbol
   */
  const format = useCallback(
    (usdAmount: number, options?: Intl.NumberFormatOptions): string => {
      const convertedVal = convert(usdAmount)
      const absVal = Math.abs(convertedVal)

      const formattedNum = absVal.toLocaleString(undefined, {
        minimumFractionDigits: options?.minimumFractionDigits ?? 2,
        maximumFractionDigits: options?.maximumFractionDigits ?? 2,
        ...options,
      })

      const sign = usdAmount < 0 ? "-" : ""
      return `${sign}${currencyInfo.symbol}${formattedNum}`
    },
    [convert, currencyInfo.symbol]
  )

  /**
   * Format an ALREADY converted raw number into user's preferred currency string
   */
  const formatRaw = useCallback(
    (convertedAmount: number, options?: Intl.NumberFormatOptions): string => {
      const absVal = Math.abs(convertedAmount)
      const formattedNum = absVal.toLocaleString(undefined, {
        minimumFractionDigits: options?.minimumFractionDigits ?? 2,
        maximumFractionDigits: options?.maximumFractionDigits ?? 2,
        ...options,
      })
      const sign = convertedAmount < 0 ? "-" : ""
      return `${sign}${currencyInfo.symbol}${formattedNum}`
    },
    [currencyInfo.symbol]
  )

  /**
   * Update preferred currency globally across app & save to backend database
   */
  const setCurrency = useCallback(
    async (code: string) => {
      try {
        setPreferredCurrencyState(code)
        localStorage.setItem("finora_preferred_currency", code)

        await settingsService.updateProfile({ currency: code })
        await syncUserWithBackend().catch(() => {})
      } catch (err) {
        console.error("Failed to persist currency preference to server:", err)
      }
    },
    [supportedCurrencies, syncUserWithBackend]
  )

  const value: CurrencyContextType = {
    preferredCurrency,
    exchangeRates,
    currencyInfo,
    supportedCurrencies,
    loading,
    convert,
    convertToBase,
    convertFromCurrency,
    format,
    formatRaw,
    setCurrency,
  }

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
}

export const useCurrency = () => {
  const context = useContext(CurrencyContext)
  if (context === undefined) {
    throw new Error("useCurrency must be used within a CurrencyProvider")
  }
  return context
}

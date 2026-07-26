import { apiClient } from "./apiClient"
import type { CurrencyInfo, ExchangeRatesResponse } from "@/types/currencyTypes"

export const DEFAULT_CURRENCIES: CurrencyInfo[] = [
  { code: "USD", symbol: "$", name: "US Dollar", flag: "🇺🇸" },
  { code: "INR", symbol: "₹", name: "Indian Rupee", flag: "🇮🇳" },
  { code: "EUR", symbol: "€", name: "Euro", flag: "🇪🇺" },
  { code: "GBP", symbol: "£", name: "British Pound", flag: "🇬🇧" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen", flag: "🇯🇵" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", flag: "🇦🇺" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", flag: "🇨🇦" },
  { code: "AED", symbol: "AED", name: "UAE Dirham", flag: "🇦🇪" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", flag: "🇸🇬" },
  { code: "CHF", symbol: "CHF", name: "Swiss Franc", flag: "🇨🇭" },
]

export const currencyService = {
  /**
   * Fetch latest exchange rates from backend API
   */
  async getExchangeRates(): Promise<ExchangeRatesResponse> {
    const response = await apiClient.get<ExchangeRatesResponse>("/currency/rates")
    return response.data
  },

  /**
   * Fetch list of supported currencies from backend API
   */
  async getSupportedCurrencies(): Promise<CurrencyInfo[]> {
    try {
      const response = await apiClient.get<{ success: boolean; currencies: CurrencyInfo[] }>("/currency/supported")
      if (response.data?.currencies) {
        return response.data.currencies
      }
    } catch (err) {
      console.warn("Failed to fetch supported currencies, using defaults", err)
    }
    return DEFAULT_CURRENCIES
  },
}

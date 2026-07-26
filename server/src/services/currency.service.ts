export interface CurrencyInfo {
  code: string
  symbol: string
  name: string
  flag: string
}

export const SUPPORTED_CURRENCIES: CurrencyInfo[] = [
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

// Fallback exchange rates relative to 1 USD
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

class CurrencyService {
  private ratesCache: Record<string, number> = { ...FALLBACK_RATES }
  private lastFetched: number = 0
  private CACHE_DURATION_MS = 12 * 60 * 60 * 1000 // 12 hours

  /**
   * Fetch latest exchange rates with USD as base
   */
  async getExchangeRates(): Promise<{ rates: Record<string, number>; updatedAt: string; source: string }> {
    const now = Date.now()
    if (now - this.lastFetched < this.CACHE_DURATION_MS && Object.keys(this.ratesCache).length > 1) {
      return {
        rates: this.ratesCache,
        updatedAt: new Date(this.lastFetched).toISOString(),
        source: "cache",
      }
    }

    try {
      const response = await fetch("https://open.er-api.com/v6/latest/USD")
      if (response.ok) {
        const data: any = await response.json()
        if (data && data.rates) {
          SUPPORTED_CURRENCIES.forEach((curr) => {
            if (data.rates[curr.code]) {
              this.ratesCache[curr.code] = data.rates[curr.code]
            }
          })
          this.lastFetched = now
          return {
            rates: this.ratesCache,
            updatedAt: new Date(this.lastFetched).toISOString(),
            source: "live_api",
          }
        }
      }
    } catch (err: any) {
      console.warn("Exchange Rate API warning (using fallback rates):", err.message || err)
    }

    return {
      rates: this.ratesCache,
      updatedAt: new Date().toISOString(),
      source: "fallback",
    }
  }

  /**
   * Get supported currencies list
   */
  getSupportedCurrencies(): CurrencyInfo[] {
    return SUPPORTED_CURRENCIES
  }

  /**
   * Convert amount from one currency to another
   */
  convertAmount(amount: number, fromCurrency = "USD", toCurrency = "USD"): number {
    if (fromCurrency === toCurrency) return amount
    const fromRate = this.ratesCache[fromCurrency] || 1
    const toRate = this.ratesCache[toCurrency] || 1
    const amountInUSD = amount / fromRate
    return amountInUSD * toRate
  }
}

export const currencyService = new CurrencyService()

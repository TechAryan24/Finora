export interface CurrencyInfo {
  code: string
  symbol: string
  name: string
  flag: string
}

export interface ExchangeRatesResponse {
  success: boolean
  base: string
  rates: Record<string, number>
  updatedAt: string
  source: string
}

export interface CurrencyContextType {
  preferredCurrency: string // e.g. "INR", "USD", "EUR"
  exchangeRates: Record<string, number>
  currencyInfo: CurrencyInfo
  supportedCurrencies: CurrencyInfo[]
  loading: boolean
  convert: (usdAmount: number) => number
  convertToBase: (userAmount: number) => number
  convertFromCurrency: (amount: number, fromCurrencyCode: string) => number
  format: (usdAmount: number, options?: Intl.NumberFormatOptions) => string
  formatRaw: (convertedAmount: number, options?: Intl.NumberFormatOptions) => string
  setCurrency: (code: string) => Promise<void>
}

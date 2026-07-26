import { Request, Response } from "express"
import { currencyService } from "../services/currency.service"

export const currencyController = {
  /**
   * GET /api/currency/rates
   * Returns current exchange rates for USD base currency
   */
  async getRates(req: Request, res: Response) {
    try {
      const data = await currencyService.getExchangeRates()
      return res.status(200).json({
        success: true,
        base: "USD",
        rates: data.rates,
        updatedAt: data.updatedAt,
        source: data.source,
      })
    } catch (err: any) {
      console.error("Error in getRates:", err)
      return res.status(500).json({ error: "Internal Server Error", message: err.message })
    }
  },

  /**
   * GET /api/currency/supported
   * Returns supported currency metadata (code, symbol, name, flag)
   */
  async getSupported(req: Request, res: Response) {
    try {
      const currencies = currencyService.getSupportedCurrencies()
      return res.status(200).json({
        success: true,
        currencies,
      })
    } catch (err: any) {
      console.error("Error in getSupported:", err)
      return res.status(500).json({ error: "Internal Server Error", message: err.message })
    }
  },
}

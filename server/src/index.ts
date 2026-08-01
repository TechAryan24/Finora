import express, { Request, Response } from "express"
import cors from "cors"
import dotenv from "dotenv"
import { unifiedGeminiClient } from "./ai/client/geminiClient"
import { unifiedGroqClient } from "./ai/client/groqClient"
import authRoutes from "./routes/authRoutes"
import userRoutes from "./routes/userRoutes"

// 1. Load environment variables & initialize Gemini primary + Groq fallback AI clients
dotenv.config()
unifiedGeminiClient.initAndValidateConfig()
unifiedGroqClient.initAndValidateConfig()

const app = express()
const PORT = process.env.PORT || 5000
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173"

// 2. Configure CORS (Cross-Origin Resource Sharing) middleware
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
)

// 3. Configure JSON & URL-encoded body parsing middleware (50mb limit for receipt image scans)
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

// 4. Root Welcome Route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    name: "Finora AI Finance Platform API",
    version: "1.0.0",
    status: "online",
    endpoints: {
      health: "/health",
      auth: "/api/auth",
      user: "/api/user",
    },
  })
})

import accountRoutes from "./routes/account.route"
import transactionRoutes from "./routes/transaction.route"
import budgetRoutes from "./routes/budget.route"
import currencyRoutes from "./routes/currency.route"
import reportRoutes from "./routes/report.route"
import receiptRoutes from "./routes/receipt.route"
import copilotRoutes from "./ai/routes/copilot.routes"
import forecastRoutes from "./routes/forecast.route"
import notificationRoutes from "./routes/notification.route"

// 5. Mount API Routes
app.use("/api/auth", authRoutes)
app.use("/api/user", userRoutes)
app.use("/api/accounts", accountRoutes)
app.use("/api/transactions", transactionRoutes)
app.use("/api/budgets", budgetRoutes)
app.use("/api/currency", currencyRoutes)
app.use("/api/reports", reportRoutes)
app.use("/api/receipts", receiptRoutes)
app.use("/api/copilot", copilotRoutes)
app.use("/api/forecast", forecastRoutes)
app.use("/api/notifications", notificationRoutes)


// 6. Server Health Check Endpoint
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    message: "Finora Express Backend Server is running smoothly",
    timestamp: new Date().toISOString(),
  })
})

import { schedulerService } from "./services/reports/scheduler.service"

// 7. Start HTTP Server listening on specified port
app.listen(PORT, () => {
  console.log(`==================================================`)
  console.log(`🚀 Finora Express Server listening on http://localhost:${PORT}`)
  console.log(`🔗 Allowed CORS Origin: ${FRONTEND_URL}`)
  console.log(`==================================================`)
  schedulerService.startScheduler()
})

export default app

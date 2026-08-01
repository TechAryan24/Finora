# 💸 Finora – AI-Powered Personal Finance Platform

> **Simple words. Clear actions. Better decisions.**  
> *A state-of-the-art, full-stack personal finance engine delivering real-time spending forecasts, AI vision receipt scanning, multi-format executive report generation, automated email delivery, and dual-provider AI intelligence.*

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-green?logo=node.js)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma_ORM-336791?logo=postgresql)](https://www.postgresql.org/)
[![AI Engine](https://img.shields.io/badge/AI_Engine-Gemini_%2B_Groq_Fallback-purple)](https://groq.com)
[![Email Service](https://img.shields.io/badge/Email_Delivery-Resend_API-black)](https://resend.com)

---

## 📌 Project Overview

Managing personal finances is often cluttered by complex jargon, manual data entry, and static spreadsheets. **Finora** bridges this gap by combining modern UX with real-time financial mathematical engines, automated report delivery, and resilient dual-provider generative AI.

Whether tracking day-to-day transactions, scanning paper receipts with AI vision, setting multi-category budgets, calculating long-term spending forecasts, or receiving automated PDF executive reports in your inbox, Finora provides instant, actionable financial clarity with zero unnecessary friction.

---

## ✨ Key Features

| Feature | Description |
| :--- | :--- |
| 📊 **Executive Reports System** | Multi-format report engine exporting **PDF**, **Excel (.xlsx)**, and **CSV** reports with customizable section visibility. |
| 📧 **Smart HTML & PDF Emailing** | One-click report emailing via **Resend API** delivering responsive HTML executive summaries alongside attached PDF documents. |
| ⏰ **Automated Cron Scheduling** | Background scheduler (`node-cron`) automatically generating and emailing weekly, monthly, quarterly, or yearly financial reports. |
| 🤖 **Financial Copilot & AI Guidance** | Conversational AI assistant powered by Gemini & Groq supporting context-aware queries, prompt response caching, and natural language recommendations. |
| 📈 **Predictive Spending Forecast** | 100% database-driven mathematical forecasting engine calculating future monthly outflow trends, discretionary buffers, and category risks. |
| 🧾 **AI Vision Receipt OCR** | Instant receipt scanner extracting merchant names, total amounts, dates, and line items directly into transaction records. |
| 🛡️ **Dynamic Health Score** | Real-time 0–100 health scoring engine evaluating savings rate, emergency coverage, debt ratio, and budget adherence. |
| 💳 **Multi-Account & Currency Hub** | Seamlessly manage bank accounts, credit cards, cash reserves, and investments with live multi-currency auto-conversion. |
| ⚡ **Resilient Dual-AI Architecture** | Production-ready AI abstraction featuring automatic failover from Google Gemini to Groq (`llama-3.3-70b`) with zero downtime. |

---

## 🏗️ High-Level System Architecture

Finora is engineered on a scalable, secure, modular architecture separated into distinct client, backend service, data & AI, and external integration layers:

![Finora High-Level Architecture](docs/architecture.png)

### 🧱 Architectural Layer Breakdown

* **💻 CLIENT (Web)**: React 18, TypeScript, Tailwind CSS, Shadcn UI & Framer Motion powering the executive Dashboard, Transactions engine, Receipt OCR Scanner, Analytics charts, AI Copilot, and Settings.
* **🚀 BACKEND (Server)**:
  * **API Layer**: Express.js handling RESTful endpoints, request validation, authentication middleware, rate limiting, and error handling.
  * **Service Layer**: Decoupled domain services (`UserService`, `TransactionService`, `CategoryService`, `ReceiptService`, `AnalyticsService`, `AIService`).
  * **Common Utilities**: Centralized logging, TTL prompt caching, rate limiting, and file handling.
* **🗄️ DATA & AI LAYER**:
  * **Database**: PostgreSQL hosted on Supabase managed via Prisma ORM (`@prisma/adapter-pg` pooler).
  * **AI Services**: Dual-provider generative AI engine with primary Google Gemini API and automatic failover to Groq (`llama-3.3-70b-versatile`).
  * **File Storage**: Receipt scan uploads and document attachments managed via Supabase Storage.
* **🌐 EXTERNAL SERVICES**:
  * **Authentication**: Supabase Auth + JWT Bearer Security.
  * **Email Service**: Resend API & Nodemailer integration for executive HTML report emails with PDF attachments.
  * **Background Scheduler**: `node-cron` background runner delivering automated weekly, monthly, and quarterly financial reports.

---

## 🚀 Local Setup & Installation

### Prerequisites
- **Node.js**: v18.x or higher
- **PostgreSQL** database (Local or Supabase)

### 1. Clone Repository
```bash
git clone https://github.com/TechAryan24/Finora.git
cd Finora
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# Database Connection (Supabase PostgreSQL via Prisma)
DATABASE_URL="postgresql://user:password@localhost:5432/finora?pgbouncer=true"
DIRECT_URL="postgresql://user:password@localhost:5432/finora"

# Supabase Auth Configuration
SUPABASE_URL="https://your-supabase-project.supabase.co"
SUPABASE_ANON_KEY="your-supabase-anon-key"

# Primary & Fallback AI Keys
GEMINI_API_KEY="your-gemini-api-key"
GEMINI_MODEL="gemini-3.6-flash"
GROQ_API_KEY="your-groq-api-key"
GROQ_MODEL="llama-3.3-70b-versatile"

# Email Delivery Configuration (Resend API)
RESEND_API_KEY="your-resend-api-key"
FROM_EMAIL="Finora Reports <onboarding@resend.dev>"
```

Initialize Prisma database schema:
```bash
npx prisma db push
npx prisma generate
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd ../client
npm install
```

Create a `.env` file in the `client/` directory:
```env
VITE_API_BASE_URL="http://localhost:5000/api"
VITE_SUPABASE_URL="https://your-supabase-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

Start the client dev server:
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📁 Project Folder Structure

```
Finora/
├── client/                     # React 18 Frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components, modals & report drawers
│   │   ├── context/            # Global Auth & Theme Providers
│   │   ├── hooks/              # Custom React Hooks
│   │   ├── pages/              # Dashboard, Forecast, Copilot, Reports, Accounts, Settings
│   │   ├── services/           # Axios API client integrations
│   │   └── index.css           # Global Tailwind Design Tokens
│   └── package.json
│
├── server/                     # Express.js Backend API
│   ├── prisma/                 # Prisma Schema & Database Models
│   ├── src/
│   │   ├── ai/                 # Unified AI Client (Gemini & Groq Fallback)
│   │   ├── controllers/        # Express Request Controllers
│   │   ├── middleware/         # Auth & Rate Limiting Middleware
│   │   ├── routes/             # API Endpoint Handlers
│   │   ├── services/           # Reporting, PDF/Excel/CSV Builders, Resend Email, Cron Scheduler
│   │   └── index.ts            # Server Entry Point
│   └── package.json
└── README.md
```

---

## 🖼️ Application Screenshots

| Executive Dashboard | Reports & Export System |
| :---: | :---: |
| ![Executive Dashboard](docs/screenshots/dashboard.png) | ![Reports & Export System](docs/screenshots/reports.png) |

| Spending Forecast | AI Vision Receipt Scanning |
| :---: | :---: |
| ![Spending Forecast](docs/screenshots/forecast.png) | ![Receipt Scanning](docs/screenshots/receipts.png) |

---

## 🔮 Future Roadmap

- 🏦 **Bank Feed Aggregation**: Open Banking API integration for automated real-time transaction syncing.
- 📱 **Native Mobile Experience**: React Native iOS & Android companion applications.
- 🎯 **Goal-Based Wealth Planner**: Automated monthly allocation engine for target savings goals.
- 🔔 **Push & Telegram Alerts**: Instant mobile notifications for unusual spending or bill due dates.
- 👨‍👩‍👧 **Shared Household Budgets**: Multi-user shared vaults with customizable role permissions.

---

## 👨‍💻 Author & Contact

Developed with ❤️ by **Aryan Bhekare**

- **GitHub**: [@TechAryan24](https://github.com/TechAryan24)
- **Project Repository**: [TechAryan24/Finora](https://github.com/TechAryan24/Finora)

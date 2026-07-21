# AI Finance Platform
## Architecture Document

Version: 1.0

---

# 1. Architecture Overview

The AI Finance Platform follows a **modern Client-Server Architecture** where the frontend and backend are completely independent applications communicating through secure REST APIs.

The application is designed to be modular, scalable, maintainable, secure, and production-ready.

Business logic, presentation logic, database access, AI services, background jobs, and integrations must remain properly separated.

---

# 2. High-Level System Architecture

```
                    User
                      │
                      ▼
        React + Vite Frontend (Client)
                      │
               Axios REST API
                      │
                      ▼
        Node.js + Express Backend (Server)
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
   Authentication   Business      AI Services
                    Logic
        │             │             │
        └─────────────┼─────────────┘
                      │
                  Prisma ORM
                      │
                      ▼
               PostgreSQL Database
                      │
      ┌───────────────┼────────────────┐
      ▼               ▼                ▼
Supabase Storage   Gemini AI        Resend
                      │
                      ▼
                   Inngest
```

---

# 3. Project Structure

```
ai-finance-platform/

│
├── client/
│
├── server/
│
├── docs/
│   ├── PRD.md
│   ├── Architecture.md
│   ├── Rules.md
│   ├── Design.md
│   ├── API.md
│   ├── Phases.md
│   └── Memory.md
│
├── README.md
│
└── .gitignore
```

---

# 4. Client Architecture

Frontend Technology

- React 19
- Vite
- TypeScript
- React Router DOM
- Tailwind CSS
- Shadcn UI

The frontend should only handle:

- UI Rendering
- Routing
- State Management
- Form Handling
- API Communication
- Theme Management

No business logic or database access should exist in the client.

---

# 5. Client Folder Structure

```
client/

public/

src/

├── assets/
│
├── components/
│   ├── ui/
│   ├── common/
│   ├── dashboard/
│   ├── forms/
│   ├── charts/
│   ├── tables/
│   ├── cards/
│   ├── modals/
│   ├── navigation/
│   └── layout/
│
├── pages/
│
├── layouts/
│
├── routes/
│
├── services/
│
├── hooks/
│
├── context/
│
├── providers/
│
├── store/
│
├── constants/
│
├── types/
│
├── utils/
│
├── lib/
│
├── data/
│
├── styles/
│
├── App.tsx
│
└── main.tsx
```

---

# 6. Client Responsibilities

The frontend is responsible for:

- Authentication UI
- Dashboard
- Navigation
- API Requests
- Charts
- Forms
- Theme
- State Management
- Error Display
- Loading States
- Responsive UI

The frontend must never directly interact with the database.

---

# 7. Backend Architecture

Backend Technology

- Node.js
- Express.js
- TypeScript

The backend should follow a layered architecture.

```
Routes
    │
Controllers
    │
Services
    │
Repositories
    │
Prisma ORM
    │
Database
```

Controllers should never contain business logic.

Services should never return HTTP responses.

Repositories should only communicate with the database.

---

# 8. Server Folder Structure

```
server/

src/

├── config/
│
├── routes/
│
├── controllers/
│
├── services/
│
├── repositories/
│
├── middlewares/
│
├── validators/
│
├── schemas/
│
├── prisma/
│
├── ai/
│
├── jobs/
│
├── emails/
│
├── uploads/
│
├── utils/
│
├── types/
│
├── app.ts
│
└── server.ts
```

---

# 9. Module Architecture

Each module should follow the same structure.

Example

```
transactions/

transaction.route.ts

transaction.controller.ts

transaction.service.ts

transaction.repository.ts

transaction.validator.ts

transaction.types.ts
```

Every feature module should remain independent.

---

# 10. Routing Architecture

Client Routes

```
/

login

register

dashboard

accounts

transactions

budgets

reports

analytics

receipt-scanner

ai-insights

settings

profile
```

Backend Routes

```
/api/auth

/api/users

/api/accounts

/api/transactions

/api/budgets

/api/reports

/api/analytics

/api/receipts

/api/insights
```

REST principles must be followed.

---

# 11. State Management

Global state should contain only shared application data.

Recommended

- Zustand

Global Store

- User
- Theme
- Notifications

Feature state should remain local whenever possible.

---

# 12. API Communication

Frontend

↓

Axios Instance

↓

Service Layer

↓

REST API

↓

Controller

↓

Service

↓

Repository

↓

Database

The frontend should never call APIs directly from components.

Every API request should go through a dedicated service layer.

---

# 13. Authentication Flow

```
User

↓

Login

↓

JWT Token

↓

HTTP Only Cookie

↓

Protected Route

↓

Backend Verification

↓

Database
```

Protected APIs must verify authentication before processing requests.

---

# 14. Database Architecture

Database

PostgreSQL

ORM

Prisma

General principles

- Normalized schema
- Foreign key relationships
- Index frequently queried fields
- Soft delete where appropriate
- UUIDs for primary keys (unless otherwise justified)
- Database migrations via Prisma

---

# 15. AI Architecture

AI Provider

Google Gemini

AI Services

- Receipt Scanner
- Financial Insights
- Spending Analysis
- Budget Recommendations

Flow

```
User

↓

Upload Receipt

↓

Express API

↓

Gemini

↓

Extract Data

↓

Validate

↓

Save Transaction

↓

Return Response
```

---

# 16. Background Jobs

Inngest handles

- Monthly Reports
- Budget Alerts
- Recurring Transactions
- Scheduled Emails
- AI Insight Generation

Background jobs should never block API responses.

---

# 17. Storage Architecture

File Storage

Supabase Storage

Supported Files

- JPG
- PNG
- PDF

Only file URLs should be stored in PostgreSQL.

---

# 18. Email Architecture

Provider

Resend

Emails

- Welcome Email
- Monthly Report
- Budget Alert
- Password Reset
- Verification Email

Email templates should be modular and reusable.

---

# 19. Security Architecture

Security Layers

- JWT Authentication
- Google OAuth
- Arcjet
- Helmet
- CORS
- Rate Limiting
- Request Validation
- Input Sanitization
- Environment Variables

Passwords must never be stored in plain text.

Sensitive keys must always remain in environment variables.

---

# 20. Error Handling

All backend errors should follow a consistent response format.

Example

```json
{
  "success": false,
  "message": "Transaction not found",
  "error": {
    "code": "TRANSACTION_NOT_FOUND"
  }
}
```

Frontend should display user-friendly messages.

No internal server details should be exposed.

---

# 21. Logging

Development

- Morgan

Production

- Structured application logging

Errors should be logged without exposing sensitive information.

---

# 22. Performance Strategy

Frontend

- Code Splitting
- Lazy Loading
- Route-based Splitting
- Memoization where appropriate
- Optimized images

Backend

- Efficient database queries
- Pagination
- Proper indexing
- Request validation
- Background processing

---

# 23. Scalability

The architecture should support future expansion, including:

- Admin Panel
- Mobile Application
- Subscription Plans
- Multi-language Support
- WebSocket Notifications
- Investment Tracking
- Cryptocurrency Integration
- AI Financial Assistant
- Open Banking APIs

New modules should be added without affecting existing features.

---

# 24. Deployment Architecture

Frontend

- Vercel

Backend

- Render / Railway / VPS

Database

- PostgreSQL

Storage

- Supabase Storage

Email

- Resend

AI

- Google Gemini

Background Jobs

- Inngest

---

# 25. Architecture Principles

The entire project must follow:

- Clean Architecture
- Layered Architecture
- SOLID Principles
- DRY (Don't Repeat Yourself)
- KISS (Keep It Simple)
- Separation of Concerns
- Feature-Based Module Design
- Type Safety
- Reusability
- Maintainability
- Scalability
- Production-Ready Code

Every new feature added to the project must conform to these architectural principles to ensure consistency across the entire codebase.
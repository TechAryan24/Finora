# AI Finance Platform
## API Design & Development Guidelines

Version: 1.0

---

# 1. Overview

This document defines the API architecture, conventions, request/response formats, authentication flow, validation strategy, error handling, versioning, and endpoint design for the AI Finance Platform.

The backend will expose a RESTful API that serves the React (Vite) frontend.

The frontend **must never communicate directly with the database**. Every operation must go through the Express API.

---

# 2. API Architecture

```
React Client
      │
      ▼
Axios Service Layer
      │
      ▼
Express Routes
      │
      ▼
Controllers
      │
      ▼
Services
      │
      ▼
Repositories
      │
      ▼
Prisma ORM
      │
      ▼
PostgreSQL
```

Each layer has a single responsibility.

---

# 3. Base URL

Development

```
http://localhost:5000/api/v1
```

Production

```
https://your-domain.com/api/v1
```

All endpoints must be versioned.

---

# 4. API Standards

Every endpoint must:

- Follow REST principles
- Return JSON
- Be versioned
- Use HTTPS in production
- Validate requests
- Return proper HTTP status codes
- Return consistent response formats

---

# 5. Authentication

Authentication Method

- JWT Access Token
- HTTP Only Refresh Token Cookie

Supported Authentication

- Email & Password
- Google OAuth

Every protected endpoint must verify authentication.

---

# 6. Standard Response Format

## Success Response

```json
{
  "success": true,
  "message": "Transaction created successfully.",
  "data": {}
}
```

---

## Error Response

```json
{
  "success": false,
  "message": "Validation failed.",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": []
  }
}
```

All APIs must return this structure.

---

# 7. HTTP Status Codes

| Code | Meaning |
|------|---------|
|200|Success|
|201|Created|
|204|No Content|
|400|Bad Request|
|401|Unauthorized|
|403|Forbidden|
|404|Not Found|
|409|Conflict|
|422|Validation Error|
|429|Too Many Requests|
|500|Internal Server Error|

---

# 8. Authentication Endpoints

```
POST    /auth/register

POST    /auth/login

POST    /auth/logout

POST    /auth/refresh

POST    /auth/forgot-password

POST    /auth/reset-password

POST    /auth/google

GET     /auth/me
```

---

# 9. User Endpoints

```
GET     /users/profile

PATCH   /users/profile

PATCH   /users/password

DELETE  /users/account
```

---

# 10. Account Endpoints

```
GET     /accounts

GET     /accounts/:id

POST    /accounts

PATCH   /accounts/:id

DELETE  /accounts/:id

PATCH   /accounts/:id/default
```

---

# 11. Transaction Endpoints

```
GET     /transactions

GET     /transactions/:id

POST    /transactions

PATCH   /transactions/:id

DELETE  /transactions/:id

DELETE  /transactions/bulk
```

Query Parameters

```
page

limit

search

sort

category

type

accountId

startDate

endDate
```

---

# 12. Budget Endpoints

```
GET     /budgets

GET     /budgets/:id

POST    /budgets

PATCH   /budgets/:id

DELETE  /budgets/:id
```

---

# 13. Analytics Endpoints

```
GET /analytics/dashboard

GET /analytics/monthly

GET /analytics/categories

GET /analytics/cashflow

GET /analytics/trends
```

---

# 14. Report Endpoints

```
GET /reports

GET /reports/monthly

GET /reports/yearly

POST /reports/generate
```

---

# 15. AI Endpoints

Receipt Scanner

```
POST /ai/receipt
```

Financial Insights

```
POST /ai/insights
```

Monthly Summary

```
GET /ai/monthly-summary
```

Budget Suggestions

```
GET /ai/budget-recommendations
```

Spending Analysis

```
GET /ai/spending-analysis
```

---

# 16. Notification Endpoints

```
GET /notifications

PATCH /notifications/:id/read

DELETE /notifications/:id
```

---

# 17. File Upload Endpoints

Receipt Upload

```
POST /uploads/receipt
```

Supported Formats

- JPG
- PNG
- PDF

Maximum Size

```
10 MB
```

---

# 18. Request Validation

Every request must be validated.

Validation Library

```
Zod
```

Validation includes

- Required fields
- Email format
- Number ranges
- String length
- File type
- File size
- UUID format

No invalid request should reach business logic.

---

# 19. Pagination

Standard Query Parameters

```
?page=1

?limit=20
```

Response

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 120,
    "totalPages": 6
  }
}
```

---

# 20. Filtering

Supported

```
category

type

account

date

amount

status
```

Example

```
GET /transactions?category=Food&type=expense
```

---

# 21. Sorting

Example

```
?sort=createdAt

?order=desc
```

Supported Fields

- createdAt
- amount
- name
- date

---

# 22. Searching

Example

```
GET /transactions?search=Amazon
```

Search should support

- Merchant
- Category
- Notes

---

# 23. Security

All APIs must use

- JWT Authentication
- Rate Limiting
- Helmet
- CORS
- Arcjet Protection
- Input Sanitization
- Zod Validation

Never expose

- Stack traces
- SQL errors
- Secrets

---

# 24. Rate Limiting

Authentication

```
5 requests/minute
```

General APIs

```
100 requests/minute
```

AI APIs

```
20 requests/hour
```

Upload APIs

```
10 uploads/hour
```

---

# 25. Error Handling

Errors should always be handled centrally.

Never return

```
throw error
```

Return

```json
{
  "success": false,
  "message": "Something went wrong."
}
```

---

# 26. Logging

Development

- Morgan

Production

- Structured application logs

Log

- Requests
- Errors
- Authentication
- AI Requests

Do not log

- Passwords
- Tokens
- Secrets

---

# 27. File Upload Flow

```
Client

↓

Express

↓

Multer

↓

Validation

↓

Supabase Storage

↓

Database

↓

Response
```

---

# 28. AI Flow

Receipt Scanner

```
Upload Receipt

↓

Gemini

↓

Extract Data

↓

Validate

↓

Return JSON
```

Financial Insights

```
Transactions

↓

Gemini

↓

Analysis

↓

Return Recommendations
```

---

# 29. API Versioning

Current Version

```
v1
```

Future versions

```
/api/v2

/api/v3
```

Older versions should remain backward compatible where possible.

---

# 30. Endpoint Naming Rules

Use nouns

Correct

```
/transactions

/accounts

/budgets
```

Avoid verbs

Incorrect

```
/getTransactions

/createBudget
```

---

# 31. Database Transactions

Use Prisma Transactions for

- Money Transfer
- Bulk Delete
- Account Updates
- Budget Updates
- AI Processing

Never perform multi-step financial operations without a database transaction.

---

# 32. API Documentation

Every endpoint should document

- Purpose
- Method
- Authentication Required
- Request Body
- Query Parameters
- Response
- Error Responses

Future integration with Swagger/OpenAPI is recommended.

---

# 33. Performance Guidelines

- Paginate all large datasets
- Select only required fields
- Avoid N+1 queries
- Use indexes
- Compress responses
- Cache non-sensitive data when appropriate

---

# 34. Definition of Done

An API endpoint is considered complete only when:

- Route created
- Controller implemented
- Service implemented
- Repository implemented
- Validation added
- Authentication applied (if required)
- Error handling implemented
- Response format standardized
- Tested successfully
- Documented

---

# 35. API Principles

Every API must follow these principles:

- RESTful
- Predictable
- Secure
- Consistent
- Scalable
- Well Documented
- Type Safe
- Production Ready

The API layer should remain independent of the frontend implementation, allowing future integration with mobile applications or third-party clients without architectural changes.
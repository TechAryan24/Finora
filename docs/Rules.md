# AI Finance Platform
## Rules & Development Guidelines

Version: 1.0

---

# 1. Purpose

This document defines the mandatory development rules, coding standards, architectural boundaries, best practices, and AI constraints for the AI Finance Platform.

Every piece of code generated during development **must follow these rules**. If a conflict arises between implementation and these guidelines, these rules take precedence.

The primary goals are:

- Maintainability
- Scalability
- Readability
- Performance
- Security
- Consistency
- Production Readiness

---

# 2. General Development Rules

The project must always prioritize:

- Clean code
- Modular architecture
- Reusable components
- Type safety
- Security
- Performance
- Accessibility
- Responsive design
- Consistent code style

Every implementation should be production-ready.

---

# 3. Technology Rules

## Frontend

Always use:

- React 19
- Vite
- TypeScript
- React Router DOM
- Tailwind CSS
- Shadcn UI
- React Hook Form
- Zod
- Axios
- Zustand
- Framer Motion
- Recharts
- Lucide React
- date-fns

---

## Backend

Always use:

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- Multer
- Helmet
- CORS
- Morgan
- Compression
- Cookie Parser
- dotenv

---

## AI

Only use:

- Google Gemini API

---

## Background Jobs

Only use:

- Inngest

---

## Email

Only use:

- Resend

---

## Storage

Only use:

- Supabase Storage

---

# 4. Never Use

Do NOT use:

- JavaScript (use TypeScript only)
- jQuery
- Bootstrap
- Material UI
- Redux
- Inline CSS
- Inline SVGs when reusable icons exist
- Hardcoded API URLs
- Hardcoded secrets
- Deprecated React APIs
- Deprecated Node APIs

---

# 5. Code Style Rules

Always:

- Write readable code
- Use meaningful variable names
- Use meaningful function names
- Keep functions focused
- Prefer composition over inheritance
- Write reusable utilities
- Keep components small
- Use early returns
- Remove dead code
- Remove unused imports

Never:

- Write duplicated code
- Leave commented-out code
- Leave TODOs in production
- Use magic numbers
- Use meaningless variable names

Example of bad names:

```
a
b
temp
data1
obj
```

Use descriptive names instead.

---

# 6. TypeScript Rules

Always:

- Use strict mode
- Define interfaces/types
- Avoid implicit any
- Use enums only when appropriate
- Prefer type inference where readable

Never use:

```
any
```

unless absolutely unavoidable.

Every API response must have a defined type.

Every prop must have a type.

Every service should return typed data.

---

# 7. Component Rules

Components must be:

- Small
- Reusable
- Independent
- Easy to test

Prefer:

```
150–250 lines
```

Maximum:

```
300 lines
```

Split large components into smaller ones.

Never mix:

- UI
- Business Logic
- API Calls

inside one component.

---

# 8. Folder Rules

Each folder should have a single responsibility.

Example

Components

→ UI only

Services

→ API calls only

Utils

→ Helper functions only

Hooks

→ Reusable logic only

Store

→ Global state only

Never place unrelated files together.

---

# 9. API Rules

Frontend must never call APIs directly.

Always use:

```
Component

↓

Service

↓

Axios

↓

Backend
```

Never write:

```
axios.get(...)
```

inside React components.

---

# 10. Business Logic Rules

Business logic belongs only in:

Backend Services

Never place business logic inside:

- React Components
- Routes
- Controllers

Controllers should only:

- Receive request
- Validate
- Call service
- Return response

---

# 11. Database Rules

Always use:

- Prisma ORM
- Repository Pattern
- Transactions where needed
- Proper relationships
- Foreign keys
- Index frequently queried columns

Never:

- Write raw SQL unless necessary
- Duplicate queries
- Repeat database logic

---

# 12. Error Handling Rules

Never ignore errors.

Always use:

```
try
catch
finally
```

Backend should have:

Central Error Middleware

Frontend should show:

- Toast notifications
- Error pages
- Friendly messages

Never expose:

- Stack traces
- SQL errors
- Environment variables

---

# 13. Validation Rules

Frontend

- React Hook Form
- Zod

Backend

- Zod Validation

Never trust frontend validation.

Always validate again on the backend.

---

# 14. Authentication Rules

Always protect:

- Private Routes
- Dashboard
- Transactions
- Accounts
- Reports
- AI Endpoints

Never expose protected APIs publicly.

JWT tokens should be securely stored.

Passwords must never be stored.

---

# 15. Security Rules

Always use:

- Helmet
- CORS
- Rate Limiting
- Arcjet
- Input Sanitization
- Validation
- Environment Variables

Never expose:

- API Keys
- Database URLs
- Secrets

Never trust user input.

---

# 16. AI Rules

Gemini AI should only be used for:

- Receipt Scanning
- Spending Analysis
- Financial Insights
- Budget Suggestions

Never allow AI to:

- Execute code
- Access the database directly
- Make financial transactions
- Modify user data without confirmation

Always validate AI responses before saving.

---

# 17. State Management Rules

Global state should only contain:

- User
- Theme
- Notifications

Feature-specific state should remain local.

Avoid unnecessary global state.

---

# 18. Performance Rules

Always:

- Lazy load pages
- Optimize images
- Memoize expensive computations
- Paginate large datasets
- Debounce searches
- Cache API requests when appropriate

Avoid unnecessary re-renders.

---

# 19. UI Rules

UI should be:

- Clean
- Modern
- Responsive
- Accessible
- Consistent

Every page should include:

- Loading State
- Empty State
- Error State

Support:

- Mobile
- Tablet
- Laptop
- Desktop

---

# 20. Accessibility Rules

Always use:

- Semantic HTML
- Labels
- Keyboard navigation
- Focus states
- ARIA attributes where needed

Maintain sufficient color contrast.

---

# 21. Git Rules

Use meaningful commit messages.

Examples:

```
feat: add transaction management

fix: resolve budget calculation bug

refactor: improve dashboard architecture

docs: update API documentation

style: improve responsive layout
```

Never commit:

- node_modules
- .env
- Build folders
- Secrets

---

# 22. Testing Rules

Before completing any feature, verify:

- No TypeScript errors
- No ESLint warnings
- No console errors
- Responsive layout
- Accessibility
- Form validation
- API integration
- Error handling

Every feature should work independently.

---

# 23. Documentation Rules

Every major module should include:

- Purpose
- Responsibilities
- Dependencies

Keep documentation updated whenever architecture changes.

---

# 24. AI Development Boundaries

The AI assistant must:

- Follow the project architecture
- Respect folder structure
- Reuse existing components
- Avoid introducing unnecessary libraries
- Avoid changing project architecture without approval
- Keep implementations modular
- Update documentation when required

The AI assistant must NOT:

- Rewrite completed modules without reason
- Duplicate existing functionality
- Introduce breaking changes
- Ignore coding standards
- Bypass validation or security practices
- Add experimental libraries without approval

---

# 25. Definition of Done

A task is considered complete only when:

- Feature is fully implemented
- Code is modular
- Code is reusable
- Types are defined
- Validation is complete
- Error handling is implemented
- Responsive design is verified
- Accessibility is considered
- No build errors exist
- No TypeScript errors exist
- No ESLint warnings exist
- Documentation is updated if required

---

# 26. Final Rule

Every file, component, API, database query, service, and feature must be developed as if it will be deployed to production.

Always prioritize:

1. Correctness
2. Security
3. Maintainability
4. Scalability
5. Performance
6. Readability

When multiple implementation options exist, choose the solution that is **simpler, more maintainable, and aligns with the architecture defined in `Architecture.md` and the requirements in `PRD.md`.**
# AI Finance Platform
## Design System & UI Guidelines

Version: 1.0

---

# 1. Design Philosophy

The AI Finance Platform should provide a modern, elegant, and professional user experience inspired by leading SaaS products such as:

- Stripe Dashboard
- Linear
- Vercel
- Notion
- Clerk
- Plaid
- Ramp
- Brex

The interface should feel:

- Modern
- Clean
- Minimal
- Premium
- Fast
- Intuitive
- Professional

The design should prioritize usability over decoration.

---

# 2. Design Principles

The UI should always follow these principles:

- Simplicity
- Consistency
- Accessibility
- Readability
- Responsive Design
- Visual Hierarchy
- Minimal Cognitive Load

Every page should have a clear purpose.

Avoid unnecessary visual clutter.

---

# 3. Theme

The application must support:

- Light Theme
- Dark Theme
- System Theme

Theme switching should work across the entire application.

User preference should persist.

---

# 4. Color Palette

## Primary Color

```
Blue
#2563EB
```

Used for:

- Primary Buttons
- Active Navigation
- Links
- Charts
- Highlights

---

## Secondary Color

```
Slate
#475569
```

Used for:

- Secondary Text
- Icons
- Labels

---

## Accent Color

```
Emerald
#10B981
```

Used for:

- Income
- Success
- Positive Growth

---

## Warning

```
Amber
#F59E0B
```

Used for:

- Budget Warning
- Pending States

---

## Error

```
Red
#EF4444
```

Used for:

- Errors
- Expense Alerts
- Failed Operations

---

## Background

Light

```
#F8FAFC
```

Dark

```
#020617
```

---

## Surface

Light

```
#FFFFFF
```

Dark

```
#0F172A
```

---

## Border

```
#E2E8F0
```

Dark

```
#1E293B
```

---

# 5. Typography

## Font Family

Primary

```
Inter
```

Fallback

```
system-ui
sans-serif
```

---

## Font Weights

Regular

```
400
```

Medium

```
500
```

Semi Bold

```
600
```

Bold

```
700
```

Extra Bold

```
800
```

---

# 6. Typography Scale

## H1

```
40px
Bold
```

---

## H2

```
32px
Bold
```

---

## H3

```
28px
SemiBold
```

---

## H4

```
24px
SemiBold
```

---

## H5

```
20px
Medium
```

---

## Body

```
16px
Regular
```

---

## Small Text

```
14px
Regular
```

---

## Caption

```
12px
Regular
```

---

# 7. Spacing System

Base spacing unit

```
4px
```

Spacing Scale

```
4

8

12

16

20

24

32

40

48

64

80

96
```

Always use consistent spacing.

Never use arbitrary values.

---

# 8. Border Radius

Small

```
6px
```

Medium

```
10px
```

Large

```
16px
```

Extra Large

```
24px
```

Cards should use:

```
16px
```

Buttons

```
10px
```

Inputs

```
10px
```

---

# 9. Shadows

Small

```
shadow-sm
```

Medium

```
shadow-md
```

Large

```
shadow-lg
```

Hover

```
shadow-xl
```

Avoid excessive shadows.

---

# 10. Icons

Library

```
Lucide React
```

Rules

- Consistent size
- Consistent stroke width
- Outline icons preferred
- Filled icons only when necessary

Default Sizes

```
16px

18px

20px

24px
```

---

# 11. Buttons

Primary

- Blue Background
- White Text

Secondary

- White Background
- Border

Outline

Ghost

Danger

Success

Loading

Disabled

Button sizes

- Small
- Medium
- Large

---

# 12. Inputs

Every input should have

- Label
- Placeholder
- Validation
- Helper Text
- Error Message

Input states

- Default
- Focus
- Disabled
- Error
- Success

---

# 13. Cards

Cards should include

- Rounded Corners
- Soft Shadow
- Hover Effect
- Consistent Padding

Cards

Dashboard Cards

Analytics Cards

Budget Cards

Account Cards

Transaction Cards

AI Insight Cards

---

# 14. Tables

Tables should support

- Search
- Sorting
- Filtering
- Pagination
- Responsive Design

Rows should have hover effects.

---

# 15. Charts

Library

```
Recharts
```

Charts

- Bar Chart
- Pie Chart
- Area Chart
- Line Chart

Charts should use consistent colors.

Income

Green

Expenses

Red

Savings

Blue

Budget

Orange

---

# 16. Forms

Every form must include

- Validation
- Error Messages
- Loading State
- Disabled State
- Success Feedback

Use

- React Hook Form
- Zod

---

# 17. Navigation

Top Navigation

Contains

- Logo
- Search
- Notifications
- User Menu
- Theme Toggle

Sidebar

Contains

- Dashboard
- Accounts
- Transactions
- Budgets
- Reports
- Analytics
- AI Insights
- Receipt Scanner
- Settings

Active item should be visually highlighted.

---

# 18. Dashboard Layout

Dashboard consists of

Top Navigation

↓

Summary Cards

↓

Charts

↓

Transactions

↓

AI Insights

↓

Budget Overview

↓

Reports

The dashboard should feel information-rich but not cluttered.

---

# 19. Animations

Library

```
Framer Motion
```

Animations

- Fade In
- Slide Up
- Slide Left
- Scale
- Hover
- Skeleton Loading

Animation duration

```
200–300ms
```

Animations should be subtle.

Avoid excessive motion.

---

# 20. Loading States

Every page should include

- Skeleton Loading
- Spinner
- Progress Bar

No blank screens.

---

# 21. Empty States

Every module should include empty states.

Examples

No Transactions

No Accounts

No Budgets

No Reports

No Notifications

Provide helpful call-to-action buttons.

---

# 22. Error States

Display friendly messages.

Example

```
Something went wrong.

Please try again.
```

Provide retry actions whenever possible.

---

# 23. Notifications

Use Toast Notifications.

Types

- Success
- Error
- Warning
- Information

Notifications should disappear automatically.

---

# 24. Responsive Design

Breakpoints

Mobile

```
<640px
```

Tablet

```
640px–1023px
```

Laptop

```
1024px–1279px
```

Desktop

```
1280px+
```

The application should be fully responsive across all devices.

---

# 25. Accessibility

Follow WCAG guidelines.

Include

- Keyboard Navigation
- Focus Indicators
- Semantic HTML
- ARIA Labels
- Color Contrast
- Screen Reader Support

Never rely on color alone to convey meaning.

---

# 26. Illustrations & Images

Style

- Minimal
- Professional
- Flat
- High Quality

Avoid

- Pixelated images
- Inconsistent illustrations
- Random stock photos

---

# 27. Micro Interactions

Include

- Button Hover
- Card Hover
- Smooth Transitions
- Page Transitions
- Input Focus
- Success Animations

Micro interactions should improve usability without distracting users.

---

# 28. Overall UI Goals

The final application should feel like a premium SaaS product suitable for production use.

Every screen should be:

- Clean
- Modern
- Consistent
- Responsive
- Accessible
- Fast
- Elegant

The design system should ensure that all pages and components share a unified visual language and provide a seamless user experience across the entire platform.
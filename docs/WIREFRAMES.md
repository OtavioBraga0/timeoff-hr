# Purpose

This document defines the expected application screens and UI states.

The goal is not visual design.

The goal is to ensure:

- consistent implementation
- predictable component hierarchy
- complete Storybook coverage
- testable user flows

All screens must be implemented using Shadcn UI components.

---

# 1. Employee Experience

Route:

```text
/
```

Purpose:

Allow employees to:

- view balances
- submit time-off requests
- observe balance changes
- understand reconciliation outcomes

---

# 2. Employee Page Layout

```text
┌─────────────────────────────────────┐
│ ExampleHR Time-Off                  │
├─────────────────────────────────────┤
│ Employee                            │
│ [ John Doe ▼ ]                      │
├─────────────────────────────────────┤
│ Available Balances                  │
│                                     │
│ New York         10 Days            │
│ California        8 Days            │
│ Texas             5 Days            │
├─────────────────────────────────────┤
│ Request Time Off                    │
│                                     │
│ Location [ Select ▼ ]               │
│ Days     [      2     ]             │
│                                     │
│ [ Submit Request ]                  │
└─────────────────────────────────────┘
```

---

# 3. Employee Loading State

```text
┌─────────────────────────────┐
│ ExampleHR                   │
├─────────────────────────────┤
│ [Skeleton]                  │
│ [Skeleton]                  │
│ [Skeleton]                  │
└─────────────────────────────┘
```

Requirements:

- use skeleton loaders
- avoid layout shift

---

# 4. Employee Empty State

```text
┌─────────────────────────────┐
│ No balances found           │
│                             │
│ Contact your administrator. │
└─────────────────────────────┘
```

---

# 5. Optimistic Update State

Scenario:

Balance:

```text
10 Days
```

Request:

```text
2 Days
```

UI immediately displays:

```text
New York

8 Days

Pending Confirmation
```

Requirements:

- optimistic value visible
- pending badge visible
- user understands state is provisional

---

# 6. Reconciliation Success State

```text
New York

8 Days

Confirmed
```

Badge:

```text
Success
```

---

# 7. Rollback State

Scenario:

Silent failure detected.

```text
New York

10 Days

Request Failed
```

Notification:

```text
Request could not be confirmed.
Balance restored.
```

---

# 8. External Refresh State

Scenario:

Anniversary bonus.

Before:

```text
10 Days
```

After:

```text
15 Days
```

Notification:

```text
Balance updated from HCM.
```

Badge:

```text
Recently Updated
```

---

# 9. Conflict State

Scenario:

Balance changed during reconciliation.

```text
┌─────────────────────────────┐
│ Balance Changed             │
│                             │
│ Your balance was updated by │
│ another process.            │
└─────────────────────────────┘
```

Requirements:

- warning banner
- refreshed balance displayed

---

# 10. Manager Experience

Route:

```text
/manager
```

Purpose:

Allow managers to:

- review requests
- approve requests
- deny requests
- observe conflicts

---

# 11. Manager Page Layout

```text
┌───────────────────────────────────────────┐
│ Pending Requests                          │
├───────────────────────────────────────────┤
│ John Doe | NY | 2 Days | Approve | Deny   │
│ Jane Doe | TX | 3 Days | Approve | Deny   │
│ Mark Doe | CA | 1 Day | Approve | Deny    │
└───────────────────────────────────────────┘
```

---

# 12. Manager Empty State

```text
┌─────────────────────────────┐
│ No pending requests.        │
└─────────────────────────────┘
```

---

# 13. Manager Approval Success

```text
Request Approved
```

Toast:

```text
The request was successfully approved.
```

---

# 14. Manager Denial Success

```text
Request Denied
```

Toast:

```text
The request was successfully denied.
```

---

# 15. Manager Conflict State

Scenario:

Balance changed before approval.

```text
┌─────────────────────────────┐
│ Approval Conflict           │
│                             │
│ Balance changed before      │
│ approval could complete.    │
└─────────────────────────────┘
```

Requirements:

- approval blocked
- request remains pending

---

# 16. Storybook Coverage Matrix

The following states require stories.

## Employee

- Loading
- Empty
- Fresh Balance
- Optimistic Pending
- Confirmed
- Rollback
- Conflict
- External Refresh

---

## Manager

- Loading
- Empty
- Pending Requests
- Approval Success
- Denial Success
- Approval Conflict

---

# 17. Accessibility Requirements

Every screen must support:

- keyboard navigation
- visible focus states
- screen readers

Required:

- semantic HTML
- ARIA labels
- ARIA live regions for balance updates

---

# 18. Definition of Complete UI

The UI is complete when:

- Employee page implemented
- Manager page implemented
- All states implemented
- Storybook stories implemented
- Accessibility verified
- Tests passing

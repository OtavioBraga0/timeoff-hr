# ExampleHR Time-Off Platform

## Architecture Document

Version: 1.0

---

# 1. Architectural Principles

The architecture must prioritize:

1. Correctness over convenience
2. Explicit state transitions
3. Recoverability from HCM inconsistencies
4. Testability
5. Separation of concerns
6. Predictable data flow

The HCM system is the authoritative source of truth.

Frontend state should always be treated as a temporary representation.

---

# 2. Technology Stack

## Framework

- Next.js 16
- App Router
- React 19
- TypeScript Strict Mode

---

## Styling

- TailwindCSS
- Shadcn UI

Reason:

- Fast development
- Accessibility support
- Consistent design system

---

## Forms

- React Hook Form
- Zod

Reason:

- Type-safe validation
- Excellent performance
- Easy testing

---

## Server State

- TanStack Query v5

Reason:

The platform revolves around:

- Background synchronization
- Optimistic updates
- Cache invalidation
- Data reconciliation

TanStack Query is the best fit.

---

## Client State

Use:

- React Context
- Local component state

Do NOT use:

- Redux
- Zustand
- MobX

Reason:

No complex global client state exists.

Most application state originates from the server.

---

## Testing

Unit Tests

- Vitest

Component Tests

- React Testing Library

Integration Tests

- Vitest
- MSW

End-to-End Tests

- Playwright

---

# 3. High-Level Architecture

```text
Browser
    │
    ▼
Next.js UI Layer
    │
    ▼
TanStack Query Layer
    │
    ▼
HCM Service Layer
    │
    ▼
Mock HCM API
```

---

# 4. Project Structure

```text
src/

├── app
│
├── components
│
├── features
│
├── services
│
├── hooks
│
├── providers
│
├── lib
│
├── types
│
├── stories
│
├── mocks
│
└── tests
```

---

# 5. Feature-Based Organization

Organize business logic by feature.

```text
features/

├── employee
│
├── manager
│
├── balances
│
├── requests
│
└── hcm
```

Avoid organizing by file type.

Do not create:

```text
components/
hooks/
services/
```

filled with unrelated business logic.

Business logic belongs to features.

---

# 6. Directory Structure

## Employee

```text
features/employee

├── components
├── hooks
├── services
├── schemas
├── stories
└── tests
```

---

## Manager

```text
features/manager

├── components
├── hooks
├── services
├── stories
└── tests
```

---

## Balances

```text
features/balances

├── api
├── hooks
├── services
├── state
├── stories
└── tests
```

---

# 7. Component Architecture

Follow a layered component model.

---

## Page Components

Responsible for:

- Layout
- Route composition

Must not contain business logic.

Example:

```text
EmployeePage
ManagerPage
```

---

## Feature Components

Responsible for:

- Business workflows

Examples:

```text
BalanceList
RequestForm
ApprovalQueue
```

---

## Shared Components

Reusable UI only.

Examples:

```text
Button
Badge
Toast
Dialog
Skeleton
```

Shared components must not contain business rules.

---

# 8. Data Flow

The application follows a unidirectional data flow.

```text
HCM
 ↓

TanStack Query

 ↓

Feature Hooks

 ↓

Feature Components

 ↓

UI
```

Components never call APIs directly.

All API access goes through hooks and services.

---

# 9. Service Layer

Every API interaction must go through services.

Example:

```text
services/hcm
```

Functions:

```ts
getBalances();

getBalance();

submitRequest();

approveRequest();

denyRequest();
```

Components must never use fetch directly.

---

# 10. Query Layer

All server state is managed through TanStack Query.

---

## Query Keys

```ts
["balances"][("balance", employeeId, locationId)]["requests"][
  "pendingRequests"
];
```

These keys are considered canonical.

---

# 11. Cache Ownership

The cache is not a source of truth.

The cache exists only to:

- Improve responsiveness
- Reduce network traffic
- Support optimistic updates

Every critical action must be verified against HCM.

---

# 12. Optimistic Mutation Architecture

Mutations must follow this lifecycle.

```text
onMutate
     ↓

Optimistic Update

     ↓

Server Request

     ↓

Reconciliation

     ↓

Confirm or Rollback
```

This flow must be implemented consistently across the platform.

---

# 13. Reconciliation Layer

A dedicated reconciliation service must exist.

Purpose:

Detect inconsistencies between:

- Optimistic cache
- Authoritative HCM state

Example:

```text
services/reconciliation
```

Functions:

```ts
reconcileBalance();

verifyRequest();

resolveConflict();
```

All reconciliation logic should remain outside UI components.

---

# 14. Polling Strategy

Balances must be refreshed periodically.

Recommended interval:

15 seconds

Polling should occur only for visible balances.

Polling implementation belongs inside custom hooks.

Example:

```ts
useBalance();
```

---

# 15. State Machines

Request lifecycle should be represented explicitly.

Allowed states:

```ts
type RequestStatus =
  | "pending"
  | "reconciling"
  | "approved"
  | "denied"
  | "rollback";
```

Avoid boolean flags.

Do not use:

```ts
isLoading;
isApproved;
isDenied;
```

when a state machine better represents behavior.

---

# 16. Error Boundaries

The application must implement:

## Route Error Boundary

For page-level failures.

---

## Query Error Handling

For API failures.

---

## Form Error Handling

For validation failures.

---

# 17. Notification System

Use toast notifications.

Events:

- Request submitted
- Request approved
- Request denied
- Balance refreshed
- Rollback performed
- Conflict detected

Notifications should originate from mutation handlers.

Not from page components.

---

# 18. Storybook Architecture

Stories belong near their feature.

Example:

```text
features/balances/stories
```

Avoid one global stories folder.

---

# 19. Mock HCM Architecture

The mock HCM must be treated like a real backend.

Implementation:

```text
app/api/hcm
```

Route Handlers:

```text
GET /balances

GET /balance

POST /request

POST /approve

POST /deny
```

---

# 20. Chaos Engine

Create a dedicated module.

```text
lib/chaos-engine
```

Responsibilities:

- Anniversary bonus
- Silent failures
- Delays
- Conflict simulation

The rest of the application should not know how failures are generated.

---

# 21. Accessibility Architecture

Every interactive component must support:

- Keyboard navigation
- Focus management
- Screen readers

Status updates must use:

ARIA live regions

for balance changes and request status changes.

---

# 22. Testing Architecture

## Unit Tests

Co-located with implementation.

Example:

```text
useBalance.ts
useBalance.test.ts
```

---

## Component Tests

Near component.

Example:

```text
BalanceCard.tsx
BalanceCard.test.tsx
```

---

## Integration Tests

Centralized.

```text
tests/integration
```

---

## E2E Tests

```text
tests/e2e
```

---

# 23. Dependency Rules

Allowed:

Page
→ Feature

Feature
→ Services

Feature
→ Shared UI

Services
→ API

Forbidden:

Shared UI
→ Features

Features
→ Other Features

Pages
→ API

Components
→ Fetch

These rules prevent architectural drift.

---

# 24. Definition of Done

A feature is complete only when:

- UI implemented
- Loading state implemented
- Error state implemented
- Storybook story created
- Unit tests created
- Integration tests created
- Accessibility verified

No feature may be considered complete without tests.

---

# 25. Architectural Guiding Principle

All business logic must live outside UI components.

Components render state.

Services execute behavior.

Hooks orchestrate workflows.

The HCM system remains the ultimate source of truth.

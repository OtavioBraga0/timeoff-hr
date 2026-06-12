# 1. Architectural Overview

The platform operates in an eventually consistent environment.

The HCM system owns all balance data and is considered the authoritative source of truth.

The frontend exists primarily to:

- display balance information
- initiate user actions
- predict outcomes through optimistic updates
- reconcile predictions against authoritative data

The architecture is intentionally designed around reliability under inconsistent backend behavior.

---

# 2. Architectural Principles

The architecture prioritizes:

1. Correctness
2. Recoverability
3. Explicit State Ownership
4. Testability
5. Maintainability

The architecture does not prioritize:

- minimizing files
- minimizing abstractions
- shortest implementation

---

# 3. System Context

```text
User
  │
  ▼
React Components
  │
  ▼
Feature Hooks
  │
  ▼
TanStack Query
  │
  ▼
Service Layer
  │
  ▼
Mock HCM API
```

Every layer has a single responsibility.

No layer may bypass another.

---

# 4. Responsibility Matrix

| Layer          | Responsibility          |
| -------------- | ----------------------- |
| UI Components  | Rendering               |
| Feature Hooks  | Workflow orchestration  |
| TanStack Query | Server-state management |
| Services       | API communication       |
| HCM            | Source of truth         |

---

# 5. Technology Decisions

## Framework

Selected:

- Next.js App Router

Reason:

- Modern React architecture
- Route handlers for mock HCM
- Strong TypeScript support

---

## State Management

Selected:

- TanStack Query

Reason:

The application's primary challenge is server-state synchronization.

Features required:

- optimistic updates
- cache invalidation
- background refresh
- mutation lifecycle
- rollback support

TanStack Query directly solves these concerns.

---

## Form Management

Selected:

- React Hook Form
- Zod

Reason:

- Type safety
- Validation consistency
- Excellent performance

---

# 6. High-Level Data Flow

Read operations:

```text
HCM
 ↓

Service Layer
 ↓

TanStack Query
 ↓

Hooks
 ↓

Components
```

---

Mutation operations:

```text
User Action
 ↓

Hook
 ↓

Optimistic Update
 ↓

Service Layer
 ↓

HCM
 ↓

Reconciliation
 ↓

Confirm OR Rollback
```

---

# 7. Project Structure

```text
src/

├── app
│
├── features
│
├── shared
│
├── services
│
├── providers
│
├── types
│
├── lib
│
├── mocks
│
└── tests
```

---

# 8. Feature-Based Organization

```text
features/

├── employee
├── manager
├── balances
├── requests
└── hcm
```

Business logic must remain inside features.

Avoid generic folders filled with unrelated files.

---

# 9. Component Tree Mapping

This section maps the component tree to architectural responsibilities.

## Employee Experience

```text
EmployeePage

 ├── BalanceList

 │     ├── BalanceCard
 │     ├── BalanceCard
 │     └── BalanceCard

 └── RequestForm
```

### EmployeePage

Responsibilities:

- route composition
- layout

Must not contain business logic.

---

### BalanceList

Responsibilities:

- consume read hooks
- render balance collection

---

### BalanceCard

Responsibilities:

- presentation only

Must remain stateless.

---

### RequestForm

Responsibilities:

- initiate mutations

Must not contain reconciliation logic.

---

## Manager Experience

```text
ManagerPage

 └── ApprovalQueue

        ├── RequestRow
        ├── RequestRow
        └── RequestRow
```

### ApprovalQueue

Responsibilities:

- consume manager hooks
- orchestrate approvals

---

### RequestRow

Responsibilities:

- presentation
- user actions

---

# 10. Service Architecture

Services represent the API boundary.

Components never call fetch directly.

## Balance Service

```ts
getBalances();

getBalance();
```

Purpose:

Read balance data.

---

## Request Service

```ts
submitRequest();

approveRequest();

denyRequest();
```

Purpose:

Execute mutations.

---

## Reconciliation Service

```ts
reconcileBalance();

verifyMutation();

resolveConflict();
```

Purpose:

Guarantee consistency.

---

# 11. Query Architecture

All server state is managed through TanStack Query.

## Query Keys

Canonical query keys:

```ts
['balances'][('balance', employeeId, locationId)]['requests']['pendingRequests'];
```

These keys must not be modified.

---

# 12. Cache Ownership

The cache is not authoritative.

The cache exists only to:

- improve responsiveness
- support optimistic updates
- reduce network traffic

Every critical operation must eventually validate against HCM.

---

# 13. Optimistic Update Architecture

Optimistic updates are required.

Lifecycle:

```text
Mutation Start
      │
      ▼

onMutate

      │
      ▼

Optimistic Cache Update

      │
      ▼

API Request

      │
      ▼

Reconciliation

      │
      ▼

Confirm OR Rollback
```

---

# 14. Reconciliation Architecture

Reconciliation exists because optimistic state may be incorrect.

Responsibilities:

- detect silent failures
- detect stale balances
- detect version conflicts
- restore authoritative state

Flow:

```text
Read Authoritative Balance
          │
          ▼

Compare Versions
          │
          ▼

Compare Expected State
          │
          ▼

Resolve Outcome
```

Possible outcomes:

```ts
confirmed;

rollback;

conflict;
```

---

# 15. Background Refresh Architecture

Balances may change externally.

Examples:

- anniversary bonus
- administrative adjustment
- manual correction

The frontend must detect these changes.

Selected Strategy:

Polling

Interval:

```ts
15000;
```

milliseconds.

Polling Responsibilities:

- refresh balances
- update cache
- notify users

---

# 16. Background Refresh During In-Flight Mutations

Scenario:

```text
Balance = 10

User requests 2

Optimistic = 8

Before reconciliation:

Anniversary Bonus = +5

Authoritative = 15
```

Decision:

Authoritative data wins.

The system must:

1. discard optimistic assumptions
2. refresh balance
3. notify the user

This prevents impossible state combinations.

---

# 17. Versioning Strategy

Each balance contains:

```ts
version: number;
```

Whenever balance changes:

```ts
version += 1;
```

Used for:

- conflict detection
- stale data detection
- reconciliation

---

# 18. Error Architecture

Errors are categorized.

## Validation Errors

Examples:

- invalid location
- invalid request

---

## Business Errors

Examples:

- insufficient balance
- balance conflict

---

## Infrastructure Errors

Examples:

- timeout
- network failure
- HCM unavailable

Each category must be handled independently.

---

# 19. Notification Architecture

Notifications are triggered by mutations.

Examples:

- request submitted
- request approved
- rollback performed
- balance refreshed
- conflict detected

Notifications must originate from hooks.

Not components.

---

# 20. Testing Architecture

Business logic must remain outside components because business logic requires testing.

Testing layers:

```text
Unit
  ↓

Component
  ↓

Integration
  ↓

E2E
```

Each layer protects a different class of regressions.

## Unit Tests

Protect:

- reconciliation
- rollback logic
- business rules

---

## Component Tests

Protect:

- rendering
- interactions

---

## Integration Tests

Protect:

- frontend/backend communication

---

## E2E Tests

Protect:

- user workflows

---

# 21. Storybook Architecture

Storybook is considered part of the architecture.

Purpose:

- executable documentation
- visual regression protection
- state catalog

Required states include:

- loading
- stale
- optimistic
- rollback
- conflict
- refreshed

---

# 22. Dependency Rules

Allowed:

```text
Page
 ↓

Feature
 ↓

Hook
 ↓

Service
 ↓

HCM
```

Forbidden:

```text
Component → Fetch

Component → HCM

Feature → Feature

Shared UI → Business Logic
```

---

# 23. Definition of Done

A feature is complete only when:

- implementation exists
- tests exist
- stories exist
- accessibility verified
- documentation updated

---

# 24. Architectural Guiding Principle

The frontend may temporarily predict the future.

The HCM system defines reality.

Whenever prediction and reality disagree, reality wins.

# 1. Executive Summary

This document defines the architecture, technical decisions, trade-offs, and implementation strategy for the ExampleHR Time-Off platform.

The primary challenge is balancing two conflicting goals:

1. Delivering a fast and responsive user experience.
2. Maintaining correctness while the source of truth is owned by an external HCM system.

The system must remain reliable when:

- balances change externally
- requests are rejected
- requests silently fail
- managers approve against stale data
- background updates occur during user interactions

This document intentionally focuses on engineering decisions rather than UI implementation details.

---

# 2. Problem Statement

ExampleHR does not own balance data.

The HCM system owns:

- balances
- balance updates
- balance rules
- approval decisions

The frontend therefore operates in an eventually consistent environment.

This creates a fundamental tension:

## Option A

Wait for HCM confirmation before updating the UI.

Pros:

- Always accurate.

Cons:

- Poor user experience.
- Perceived latency.
- Unresponsive application.

---

## Option B

Update the UI immediately.

Pros:

- Fast user experience.
- Responsive interactions.

Cons:

- Requires rollback support.
- Requires reconciliation logic.
- Requires conflict handling.

---

# Decision

Use optimistic updates with mandatory reconciliation.

This provides a responsive user experience while preserving correctness.

---

# 3. Key Engineering Challenges

The project exists primarily to solve the following challenges.

---

## Challenge 1

Balances can change externally.

Example:

```text
User sees 10 days

Anniversary bonus occurs

Actual balance becomes 15 days
```

The application must detect and reconcile external changes.

---

## Challenge 2

HCM may return success but fail to persist data.

Example:

```text
Request submitted

API returns success

Request never saved
```

The application must detect silent failures.

---

## Challenge 3

Managers may approve using stale data.

The application must validate balances at approval time.

---

## Challenge 4

Background refreshes may occur while mutations are in flight.

The application must resolve competing updates safely.

---

# 4. Architectural Goals

The architecture should optimize for:

1. Correctness
2. Recoverability
3. User trust
4. Testability
5. Maintainability

The architecture should not optimize for:

- minimal code
- minimal files
- implementation speed

---

# 5. State Management Decision

Several options were evaluated.

---

## Option A — Redux Toolkit

Pros:

- Mature ecosystem
- Predictable state updates

Cons:

- Server state duplicated in Redux
- Additional complexity
- Manual cache invalidation
- Manual synchronization

Decision:

Rejected.

Most state originates from the server.

Redux would duplicate concerns already solved by TanStack Query.

---

## Option B — TanStack Query

Pros:

- Optimistic updates
- Background synchronization
- Cache invalidation
- Mutation lifecycle support
- Server-state focused architecture

Cons:

- Additional learning curve

Decision:

Selected.

The platform's primary challenge is managing server state.

TanStack Query directly addresses this problem.

---

# 6. Data Synchronization Strategy

Two synchronization approaches were evaluated.

---

## Option A — WebSockets

Pros:

- Real-time updates
- Low latency

Cons:

- More infrastructure
- More complexity
- Harder to test
- Not required by assignment

Decision:

Rejected.

---

## Option B — Polling

Pros:

- Simple
- Predictable
- Easy to test
- Compatible with Storybook
- Works well with mock APIs

Cons:

- Small amount of unnecessary traffic

Decision:

Selected.

Polling every 15 seconds provides acceptable freshness while remaining easy to reason about.

---

# 7. Optimistic vs Pessimistic Updates

This is the most important architectural decision in the system.

---

## Option A — Pessimistic Updates

Flow:

```text
Submit Request
    ↓
Wait for HCM
    ↓
Update UI
```

Pros:

- Always correct

Cons:

- Slow
- Poor user experience
- High perceived latency

Decision:

Rejected.

---

## Option B — Optimistic Updates

Flow:

```text
Submit Request
    ↓
Update UI Immediately
    ↓
Call HCM
    ↓
Reconcile
```

Pros:

- Responsive
- Modern UX

Cons:

- Requires rollback support

Decision:

Selected.

The benefits outweigh the complexity.

---

# 8. Reconciliation Strategy

Because optimistic updates are used, reconciliation becomes mandatory.

The frontend must verify every mutation against authoritative data.

Flow:

```text
Mutation
    ↓

Optimistic Update
    ↓

HCM Response
    ↓

Authoritative Balance Read
    ↓

Compare State
    ↓

Confirm or Rollback
```

No mutation is considered complete until reconciliation succeeds.

---

# 9. Handling Background Refresh During In-Flight Mutations

This is the most difficult consistency problem in the application.

Scenario:

```text
Balance = 10

User requests 2 days

Optimistic Balance = 8

Before reconciliation:

Anniversary bonus adds +5

Authoritative Balance = 15
```

Question:

Which value should the UI display?

Options:

### Preserve optimistic state

Problem:

May display incorrect information.

---

### Merge states

Problem:

Complex.
May produce impossible values.

---

### Authoritative state wins

Pros:

Simple.
Correct.
Predictable.

Decision:

Selected.

Whenever authoritative data conflicts with optimistic assumptions, authoritative data wins.

The user is informed that the balance changed externally.

---

# 10. Cache Invalidation Strategy

Caching improves responsiveness.

Caching cannot become a source of truth.

The cache exists only as a performance optimization.

---

## Invalidation Rules

After request creation:

Invalidate:

```text
balance
requests
```

---

After approval:

Invalidate:

```text
pendingRequests
balance
```

---

After external refresh:

Invalidate:

```text
affected balance
```

---

# 11. Component Tree Ownership

The component tree maps directly to responsibility boundaries.

```text
EmployeePage

 ├── BalanceList
 │
 │     ├── BalanceCard
 │     ├── BalanceCard
 │
 └── RequestForm
```

Responsibilities:

EmployeePage

- Route composition

BalanceList

- Read state

BalanceCard

- Presentation

RequestForm

- Mutation initiation

---

Manager Tree

```text
ManagerPage

 └── ApprovalQueue

         └── RequestRow
```

Responsibilities:

ManagerPage

- Route composition

ApprovalQueue

- Request orchestration

RequestRow

- Approval actions

---

# 12. Separation of Concerns

Business logic must never exist inside UI components.

Responsibilities:

Components

- Render state

Hooks

- Coordinate workflows

Services

- Execute business logic

HCM

- Own data

This separation maximizes testability.

---

# 13. Testing Philosophy

The assignment explicitly values testing.

The system must be difficult to break accidentally.

Testing therefore focuses on:

- business rules
- reconciliation
- rollback logic
- consistency guarantees

rather than only rendering behavior.

---

# 14. Why Storybook Matters

Storybook is not being used only for UI development.

Storybook acts as:

- executable documentation
- state catalog
- regression safety net

Every meaningful state must be represented.

Including:

- optimistic
- stale
- rollback
- conflict
- silent failure
- anniversary refresh

---

# 15. Success Criteria

The solution is successful when:

- The UI feels immediate.
- The system remains correct.
- Silent failures are recoverable.
- Conflicts are recoverable.
- Managers cannot approve against stale balances.
- External balance updates are visible.
- Every state is testable.
- Future contributors cannot break core behavior without failing tests.

---

# 16. Guiding Principle

Speed is optimistic.

Truth is authoritative.

The frontend may predict reality.

Only the HCM system may confirm reality.

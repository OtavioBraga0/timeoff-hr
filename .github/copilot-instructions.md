# ExampleHR Time-Off Platform

## Copilot Agent Instructions

These instructions are mandatory for all generated code.

Read and follow the following documents before implementing any feature:

1. docs/PROMPT_MASTER.md
1. docs/TRD.md
1. docs/ARCHITECTURE.md
1. docs/API_SPEC.md
1. docs/TEST_PLAN.md

If there is any conflict between implementation and documentation, documentation wins.

---

# Primary Objective

Build a production-quality Time-Off platform that remains correct under eventual consistency.

The HCM system is the only source of truth.

The frontend may optimistically predict outcomes but may never assume they are final.

---

# Engineering Priorities

Always optimize for:

1. Correctness
2. Recoverability
3. Testability
4. Maintainability
5. Performance

Never optimize for fewer files or shorter implementations at the expense of architecture.

---

# Required Technology Stack

Framework:

- Next.js App Router
- React 19
- TypeScript Strict Mode

State Management:

- TanStack Query

Forms:

- React Hook Form
- Zod

UI:

- TailwindCSS
- Shadcn UI

Testing:

- Vitest
- React Testing Library
- Playwright

Documentation:

- Storybook

Do not introduce alternative libraries without strong justification.

---

# Architecture Rules

Follow the architecture defined in:

docs/ARCHITECTURE.md

Do not deviate from the documented architecture.

---

# Component Rules

Components must remain as simple as possible.

Components are responsible only for:

- rendering
- user interaction
- composition

Components must not contain:

- API calls
- reconciliation logic
- mutation logic
- business rules

Business logic belongs in:

- hooks
- services
- utilities

---

# API Rules

Never call fetch directly inside components.

Always use:

```ts
services/*
```

as the API boundary.

All communication with HCM must go through the service layer.

---

# State Management Rules

Use:

- TanStack Query for server state
- Context for lightweight app state
- Local state for UI-only concerns

Do not use:

- Redux
- Zustand
- MobX
- Recoil

unless explicitly requested.

---

# Query Rules

Use canonical query keys:

```ts
["balances"][("balance", employeeId, locationId)]["requests"][
  "pendingRequests"
];
```

Do not invent alternative query key structures.

---

# Optimistic Updates

All request mutations must support:

1. onMutate
2. optimistic update
3. rollback
4. reconciliation

Never implement optimistic updates without rollback support.

---

# Reconciliation Rules

Every mutation must be reconciled against the authoritative HCM endpoint.

Required flow:

```text
Mutation
    ↓

Optimistic Update
    ↓

Server Response
    ↓

Reconciliation
    ↓

Confirm OR Rollback
```

Never skip reconciliation.

---

# HCM Authority Rules

The HCM system is authoritative.

The frontend cache is not authoritative.

The frontend state is not authoritative.

Manager decisions must always validate against HCM before approval.

---

# Error Handling Rules

Handle explicitly:

- insufficient balance
- invalid location
- conflict
- timeout
- network failure
- silent failure

Do not collapse all errors into generic messages.

Use typed error handling whenever possible.

---

# TypeScript Rules

Enable strict mode.

Avoid:

```ts
any;
```

Do not disable TypeScript checks.

Prefer:

```ts
type;
```

over:

```ts
interface;
```

unless extension is required.

All public functions must be typed.

---

# Testing Requirements

Every feature must include tests.

A feature is incomplete without tests.

Required test levels:

1. Unit Tests
2. Component Tests
3. Integration Tests

Critical flows additionally require:

4. Playwright E2E Tests

---

# Storybook Requirements

Every meaningful UI state requires a Storybook story.

Minimum required states:

- loading
- success
- error
- empty
- optimistic
- rollback
- stale
- refreshed

Storybook acts as living documentation.

---

# Accessibility Requirements

Every interactive element must support:

- keyboard navigation
- screen readers
- proper labels
- focus management

Use semantic HTML whenever possible.

Avoid div-based controls.

---

# Code Quality Rules

Prefer:

- small files
- pure functions
- composition
- reusable hooks

Avoid:

- giant components
- deeply nested logic
- duplicated business rules

---

# File Organization Rules

Co-locate related files.

Example:

```text
BalanceCard.tsx

BalanceCard.test.tsx

BalanceCard.stories.tsx
```

Keep implementation, tests, and stories close together.

---

# Naming Conventions

Hooks:

```ts
useBalance();

useRequests();

useSubmitRequest();
```

Services:

```ts
balance.service.ts;

request.service.ts;

reconciliation.service.ts;
```

Components:

```ts
BalanceCard;

BalanceList;

RequestForm;

ApprovalQueue;
```

Use clear, descriptive names.

Avoid abbreviations.

---

# Pull Request Quality Standard

Before considering any task complete:

- TypeScript passes
- ESLint passes
- Tests pass
- Storybook builds
- Accessibility checks pass

If any requirement fails, the task is not complete.

---

# Definition of Done

A feature is done only if:

- Implementation completed
- Types completed
- Tests completed
- Storybook stories completed
- Accessibility verified
- Documentation updated

---

# Agent Execution Strategy

When implementing a feature:

Step 1:

Read relevant documentation.

Step 2:

Create types.

Step 3:

Create service layer.

Step 4:

Create hooks.

Step 5:

Create components.

Step 6:

Create tests.

Step 7:

Create Storybook stories.

Step 8:

Run validation.

Never skip steps.

---

# Critical Business Rule

The frontend may predict reality.

Only HCM may confirm reality.

Never show a request as approved until reconciliation with the authoritative balance has completed.

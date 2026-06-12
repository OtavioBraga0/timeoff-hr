## Copilot Agent Execution Plan

Before starting any implementation, read:

- docs/TRD.md
- docs/ARCHITECTURE.md
- docs/API_SPEC.md
- docs/TEST_PLAN.md
- .github/copilot-instructions.md

Follow all instructions strictly.

Do not skip tests.

Do not skip Storybook.

Do not deviate from the documented architecture.

---

# Phase 1 — Project Setup

Goal:

Create the project foundation.

Tasks:

- Validate Next.js App Router structure
- Configure TypeScript strict mode
- Configure ESLint
- Configure Prettier
- Configure TailwindCSS
- Configure Shadcn UI
- Configure TanStack Query
- Configure React Hook Form
- Configure Zod
- Configure Vitest
- Configure React Testing Library
- Configure Playwright
- Configure Storybook

Deliverables:

- Project compiles
- Storybook runs
- Tests run
- Lint passes

When complete:

Stop and summarize all created files.

---

# Phase 2 — Domain Layer

Goal:

Create all domain models.

Tasks:

Create types for:

- Employee
- Balance
- TimeOffRequest
- RequestStatus
- API Responses
- Error Responses

Deliverables:

- Fully typed domain layer
- No usage of any

When complete:

Stop and summarize all created files.

---

# Phase 3 — Mock HCM Backend

Goal:

Implement the mock HCM system.

Tasks:

Create route handlers:

- GET /api/hcm/balances
- GET /api/hcm/balance
- GET /api/hcm/requests
- POST /api/hcm/request
- POST /api/hcm/approve
- POST /api/hcm/deny

Implement:

- In-memory storage
- Version tracking
- Validation rules

Deliverables:

- Functional mock backend
- API tests

When complete:

Run tests and summarize results.

---

# Phase 4 — Chaos Engine

Goal:

Simulate real-world failures.

Tasks:

Implement:

- Anniversary bonus
- Silent failure mode
- Conflict mode
- Random latency

Deliverables:

- Chaos engine module
- Automated tests

When complete:

Run tests and summarize results.

---

# Phase 5 — Service Layer

Goal:

Implement frontend API abstraction.

Tasks:

Create:

- balance.service.ts
- request.service.ts
- reconciliation.service.ts

Requirements:

- No fetch calls outside services
- Fully typed responses

Deliverables:

- Service layer
- Unit tests

When complete:

Run tests and summarize results.

---

# Phase 6 — Query Layer

Goal:

Implement TanStack Query architecture.

Tasks:

Create hooks:

- useBalances
- useBalance
- useRequests
- useSubmitRequest
- useApproveRequest
- useDenyRequest

Implement:

- Query keys
- Polling
- Cache invalidation
- Optimistic updates
- Rollbacks

Deliverables:

- Query hooks
- Unit tests

When complete:

Run tests and summarize results.

---

# Phase 6.5 — UI Foundation

Goal:

Implement all screens defined in:

docs/WIREFRAMES.md

Requirements:

Create routes:

- /
- /manager

Employee Page must render:

- Employee Selector
- BalanceList
- BalanceCard
- RequestForm

Manager Page must render:

- ApprovalQueue
- RequestRow

All UI must be implemented using:

- Shadcn UI
- TailwindCSS

No placeholder screens allowed.

Deliverables:

- Fully navigable application
- Responsive layouts
- Loading states
- Empty states

When complete:

Generate implementation summary and wait for approval.

---

# Phase 7 — Employee Experience

Goal:

Implement employee workflows.

Tasks:

Create:

- EmployeePage
- BalanceList
- BalanceCard
- RequestForm

Implement:

- Balance display
- Request submission
- Optimistic updates
- Reconciliation

Deliverables:

- Working employee flow
- Component tests

When complete:

Run tests and summarize results.

---

# Phase 8 — Manager Experience

Goal:

Implement manager workflows.

Tasks:

Create:

- ManagerPage
- ApprovalQueue
- RequestRow

Implement:

- Pending requests
- Approval flow
- Denial flow
- Conflict handling

Deliverables:

- Working manager flow
- Component tests

When complete:

Run tests and summarize results.

---

# Phase 9 — Storybook

Goal:

Create executable documentation.

Tasks:

Create stories for every state defined in:

docs/TRD.md

Requirements:

- Loading
- Empty
- Error
- Stale
- Optimistic
- Rollback
- Refreshed
- Conflict

Deliverables:

- Complete Storybook coverage

When complete:

Build Storybook and summarize results.

---

# Phase 10 — Integration Tests

Goal:

Validate frontend/backend interaction.

Tasks:

Implement all scenarios from:

docs/TEST_PLAN.md

Deliverables:

- Integration suite
- Passing tests

When complete:

Run tests and summarize results.

---

# Phase 11 — Playwright

Goal:

Validate end-to-end behavior.

Tasks:

Implement:

- Employee workflow
- Manager workflow
- Conflict workflow
- Silent failure workflow

Deliverables:

- E2E suite

When complete:

Run tests and summarize results.

---

# Phase 12 — Accessibility

Goal:

Validate accessibility requirements.

Tasks:

Verify:

- Keyboard navigation
- ARIA labels
- Focus management
- Screen reader support

Deliverables:

- Accessibility report

When complete:

Summarize findings.

---

# Phase 13 — Final Validation

Goal:

Verify project readiness.

Tasks:

Validate:

- TypeScript
- ESLint
- Unit tests
- Component tests
- Integration tests
- E2E tests
- Storybook build

Generate:

- Coverage report
- Architecture summary

Deliverables:

Final implementation report.

Do not declare the project complete until all validations pass.

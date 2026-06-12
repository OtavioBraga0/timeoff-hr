# ExampleHR Time-Off Platform

## Test Strategy & Validation Plan

Version: 1.0

---

# 1. Purpose

This document defines the testing strategy for the ExampleHR Time-Off platform.

The primary goal is not simply to verify functionality.

The goal is to guarantee system correctness under:

- Eventual consistency
- Optimistic updates
- Rollbacks
- Silent failures
- Balance conflicts
- External balance mutations

The test suite must make regressions difficult and highly visible.

---

# 2. Testing Pyramid

The project follows the testing pyramid.

```text
           E2E
            ▲
            │
     Integration
            ▲
            │
     Component Tests
            ▲
            │
       Unit Tests
```

---

# 3. Testing Tools

## Unit Testing

- Vitest

---

## Component Testing

- React Testing Library
- Vitest

---

## Integration Testing

- Vitest
- MSW

---

## End-to-End Testing

- Playwright

---

## Storybook Testing

- Storybook Interaction Tests

---

# 4. Testing Philosophy

Every business rule must be protected by automated tests.

Every user-facing state must be represented in Storybook.

Every critical workflow must be validated through integration or E2E testing.

No feature is considered complete without tests.

---

# 5. Unit Test Coverage

Unit tests validate isolated business logic.

Target coverage:

95%+

---

# 6. Balance Reconciliation Tests

File:

```text
reconciliation.service.test.ts
```

---

## Scenario

Matching balance after mutation.

Expected:

- reconciliation succeeds
- request confirmed

---

## Scenario

Balance mismatch detected.

Expected:

- rollback executed
- warning generated

---

## Scenario

Version mismatch detected.

Expected:

- conflict state returned

---

## Scenario

Authoritative balance missing.

Expected:

- reconciliation failure
- retry triggered

---

# 7. Optimistic Update Tests

File:

```text
use-submit-request.test.ts
```

---

## Scenario

Request submitted successfully.

Expected:

- optimistic balance applied

---

## Scenario

Server rejects request.

Expected:

- balance restored

---

## Scenario

Silent failure detected later.

Expected:

- rollback executed

---

## Scenario

Concurrent mutation detected.

Expected:

- optimistic state replaced by authoritative state

---

# 8. Validation Tests

File:

```text
request-form.schema.test.ts
```

---

## Invalid Location

Expected:

validation failure

---

## Zero Days Requested

Expected:

validation failure

---

## Negative Days Requested

Expected:

validation failure

---

## Missing Employee

Expected:

validation failure

---

# 9. Component Test Coverage

Each component must be tested independently.

---

# 10. BalanceCard Component

File:

```text
BalanceCard.test.tsx
```

---

## Loading State

Expected:

skeleton rendered

---

## Fresh Balance

Expected:

balance displayed

---

## Stale Balance

Expected:

stale badge displayed

---

## Updated Balance

Expected:

refresh indicator displayed

---

## Error State

Expected:

error message displayed

---

# 11. RequestForm Component

File:

```text
RequestForm.test.tsx
```

---

## Successful Submission

Expected:

request sent

---

## Validation Failure

Expected:

validation message displayed

---

## Optimistic Update

Expected:

balance updated immediately

---

## Rollback

Expected:

balance restored

---

# 12. ApprovalQueue Component

File:

```text
ApprovalQueue.test.tsx
```

---

## Pending Requests

Expected:

requests rendered

---

## Approval Success

Expected:

request status updated

---

## Approval Conflict

Expected:

conflict banner displayed

---

## Denial Success

Expected:

request removed from queue

---

# 13. Toast Notification Tests

File:

```text
notifications.test.tsx
```

---

## Request Submitted

Expected:

success notification

---

## Request Rejected

Expected:

error notification

---

## Balance Refreshed

Expected:

refresh notification

---

## Rollback Performed

Expected:

rollback notification

---

# 14. Storybook Coverage

Every meaningful UI state must exist as a Storybook story.

Storybook is considered executable documentation.

---

# 15. Balance Stories

File:

```text
BalanceCard.stories.tsx
```

Required stories:

- Loading
- Fresh
- Stale
- Updated
- Error

---

# 16. Request Stories

File:

```text
RequestForm.stories.tsx
```

Required stories:

- Default
- Validation Error
- Optimistic Pending
- Success
- Rollback

---

# 17. Manager Stories

File:

```text
ApprovalQueue.stories.tsx
```

Required stories:

- Empty
- Pending Requests
- Approval Success
- Approval Conflict
- Denied Request

---

# 18. Integration Test Coverage

Integration tests verify complete frontend/backend interactions.

The mock HCM service must be included.

---

# 19. Employee Happy Path

File:

```text
employee-request.integration.test.ts
```

---

## Scenario

Balance:

10

Request:

2

Expected:

- optimistic update
- request persisted
- reconciliation succeeds
- final balance = 8

---

# 20. Insufficient Balance

Balance:

5

Request:

10

Expected:

- HCM rejects request
- rollback executed
- error displayed

---

# 21. Silent Failure Scenario

Balance:

10

Request:

2

Mock HCM:

returns success
does not persist request

Expected:

- optimistic update applied
- reconciliation detects failure
- rollback performed

---

# 22. Anniversary Bonus Scenario

Balance:

10

Anniversary event:

+5

Expected:

- polling detects change
- UI updates automatically
- notification shown

---

# 23. Concurrent Update Scenario

User submits request.

Before reconciliation:

balance changes externally.

Expected:

- version mismatch detected
- authoritative state wins

---

# 24. Manager Integration Tests

File:

```text
manager-approval.integration.test.ts
```

---

## Approval Success

Expected:

request approved

---

## Approval Conflict

Expected:

conflict returned

---

## Approval After Balance Change

Expected:

approval blocked

---

## Denial Flow

Expected:

request denied

---

# 25. Mock HCM Tests

File:

```text
hcm-api.integration.test.ts
```

Validate:

- balances endpoint
- balance endpoint
- request endpoint
- approve endpoint
- deny endpoint

---

# 26. Chaos Engine Tests

File:

```text
chaos-engine.test.ts
```

Validate:

- anniversary bonus
- silent failures
- latency simulation
- conflict simulation

---

# 27. Playwright End-to-End Coverage

The E2E suite validates real user behavior.

---

# 28. Employee Workflow

File:

```text
employee-flow.spec.ts
```

Steps:

1. Open application
2. Load balances
3. Submit request
4. Observe optimistic update
5. Observe reconciliation
6. Verify final state

---

# 29. Manager Workflow

File:

```text
manager-flow.spec.ts
```

Steps:

1. Open manager view
2. Review request
3. Approve request
4. Verify request status
5. Verify balance update

---

# 30. Silent Failure Workflow

File:

```text
silent-failure.spec.ts
```

Steps:

1. Enable silent failure mode
2. Submit request
3. Observe optimistic update
4. Observe rollback
5. Verify warning displayed

---

# 31. Conflict Workflow

File:

```text
conflict-flow.spec.ts
```

Steps:

1. Open manager view
2. Trigger balance mutation
3. Attempt approval
4. Verify conflict handling

---

# 32. Accessibility Tests

Automated checks:

- keyboard navigation
- focus management
- ARIA labels
- ARIA live regions

Tools:

- Playwright
- Axe

---

# 33. Coverage Requirements

Minimum:

Unit Coverage

95%

Integration Coverage

90%

Critical Flow Coverage

100%

---

# 34. Release Gate

The application may not be considered complete unless:

- All tests pass
- All Storybook stories render
- Coverage thresholds met
- Accessibility checks pass
- No unresolved rollback scenarios exist

---

# 35. Success Criteria

The test suite is successful when it guarantees that:

- Optimistic updates cannot silently break
- Rollbacks always work
- Reconciliation always runs
- Silent failures are detected
- Balance conflicts are recoverable
- Future contributors cannot accidentally violate core business rules

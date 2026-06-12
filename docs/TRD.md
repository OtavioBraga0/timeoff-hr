# ExampleHR Time-Off Platform

## Technical Requirements Document (TRD)

Version: 1.0

Author: Engineering

---

# 1. Executive Summary

This document defines the technical requirements for building the ExampleHR Time-Off platform.

The system enables employees to:

- View available time-off balances
- Submit time-off requests

And enables managers to:

- Review pending requests
- Approve or deny requests

The Human Capital Management (HCM) system remains the authoritative source of truth for all balance-related information.

The frontend must provide a fast and responsive user experience while maintaining correctness in the presence of eventual consistency, stale data, delayed updates, conflicting writes, and silent failures.

---

# 2. Problem Statement

Time-off balances are owned by an external HCM system.

ExampleHR cannot guarantee that:

- Displayed balances are always current
- Requests are immediately persisted
- HCM responses are always correct
- Other systems are not modifying balances simultaneously

Examples:

- Employee receives an anniversary bonus while application is open
- Manager approves a request using stale balance data
- HCM returns success but fails to persist the request
- Balance changes between request creation and approval

The platform must reconcile these situations without misleading users.

---

# 3. Product Goals

## Primary Goals

### Fast User Experience

Users should receive immediate feedback after performing actions.

### Correctness

The UI must never present information as final before confirmation from HCM.

### Recoverability

Every inconsistency must be detectable and recoverable.

### Transparency

The system should clearly communicate when data may be stale or pending verification.

---

# 4. Non-Goals

The following are outside the scope of this project:

- Authentication systems
- Authorization providers
- Payroll integration
- Calendar integrations
- Multi-tenant infrastructure
- Real HCM integrations

Mock implementations are sufficient.

---

# 5. Personas

## Employee

Responsibilities:

- View balances
- Submit time-off requests

Needs:

- Fast feedback
- Accurate balances
- Clear request status

Must never experience:

- Approved → later denied

---

## Manager

Responsibilities:

- Review pending requests
- Approve or deny requests

Needs:

- Confidence that balance data is current
- Visibility into balance state during approval

Must never approve based on outdated information.

---

# 6. Core Requirements

## Employee View

Must provide:

### Balance Overview

Display balances grouped by location.

Required fields:

- Location Name
- Available Days
- Last Sync Time
- Balance Status

### Request Submission

Allow submission of time-off requests.

Required inputs:

- Location
- Requested Days

---

## Manager View

Must provide:

### Pending Requests List

Display:

- Employee
- Location
- Requested Days
- Current Balance
- Request Status
- Last Sync Timestamp

### Request Actions

Allow:

- Approve
- Deny

Before approval the system must revalidate balance information.

---

# 7. Balance Lifecycle

The HCM system is the authoritative source of truth.

The frontend cache is considered a temporary representation only.

## Balance States

### Fresh

Balance matches latest HCM version.

### Stale

Balance has not been refreshed recently.

### Reconciling

Balance is being validated.

### Updated

Balance was refreshed after background reconciliation.

---

# 8. Optimistic Updates Strategy

The platform shall implement optimistic updates.

Rationale:

Employees expect immediate feedback after submitting requests.

Without optimistic updates:

- UI appears slow
- User confidence decreases

With optimistic updates:

- UI feels responsive
- Requests appear instantly

However:

Optimistic state must never be treated as final truth.

---

## Required Mutation Flow

### Step 1

User submits request.

### Step 2

Balance updates optimistically.

Example:

Available Days = 10

Request = 2

UI immediately displays:

Available Days = 8

Status:

Pending Confirmation

### Step 3

Request sent to HCM.

### Step 4

Frontend immediately performs reconciliation.

### Step 5

Authoritative balance is retrieved.

### Step 6

Result evaluated.

Possible outcomes:

- Confirm
- Reject
- Rollback

---

# 9. Reconciliation Strategy

Reconciliation is mandatory after every mutation.

Purpose:

Detect:

- Silent failures
- Stale cache
- External mutations
- Version conflicts

Process:

1. Read authoritative balance
2. Compare against optimistic state
3. Resolve inconsistencies

Possible outcomes:

### Match

Optimistic state becomes confirmed.

### Mismatch

Optimistic state rolled back.

### Conflict

User informed of concurrent change.

---

# 10. Silent Failure Handling

The frontend must assume success responses may be incorrect.

Example:

User requests 2 days.

Balance:

10 → 8

HCM returns success.

Reconciliation later reveals:

Actual balance = 10

Conclusion:

Request was never persisted.

Required behavior:

- Rollback optimistic balance
- Display warning
- Mark request as failed

The system must never display:

Approved

before reconciliation completes.

---

# 11. Background Refresh Strategy

Balances may change independently of ExampleHR.

Examples:

- Anniversary bonus
- New year allocation
- Administrative updates

Required behavior:

- Detect balance changes
- Update cache
- Notify user

Updates should be visible without page refresh.

---

# 12. Cache Strategy

The application shall use server-state caching.

Requirements:

- Initial hydration from batch endpoint
- Per-row reconciliation from real-time endpoint
- Query invalidation after mutations
- Background refetching

Cache must never be treated as authoritative.

---

# 13. Error Handling

The system must gracefully handle:

### Invalid Location

Show validation error.

### Insufficient Balance

Show rejection state.

### Network Timeout

Show retry mechanism.

### HCM Conflict

Prompt user to refresh.

### Silent Failure

Rollback optimistic state.

### Unknown Error

Display generic recovery message.

---

# 14. Storybook Requirements

Every meaningful state must have a dedicated Storybook story.

Required stories:

### Employee

- Loading
- Empty
- Loaded
- Stale
- Optimistic Pending
- Optimistic Confirmed
- Rollback
- Rejected
- Silent Failure
- Refreshed Balance

### Manager

- Loading
- Empty Queue
- Pending Requests
- Approval Success
- Approval Conflict
- Denied Request

### Shared Components

- Toast Notifications
- Error Banners
- Status Badges

Storybook serves as executable documentation.

---

# 15. Testing Strategy

The project must prioritize reliability.

The goal is to make future regressions difficult.

---

## Unit Tests

Validate:

- Business rules
- Optimistic updates
- Reconciliation logic
- Rollback behavior
- State transitions

Target coverage:

95%+

---

## Component Tests

Validate:

- Rendering
- User interactions
- Status transitions

Tools:

- React Testing Library
- Vitest

---

## Integration Tests

Validate:

- Frontend ↔ Mock HCM interactions
- Cache invalidation
- Reconciliation flows

---

## End-to-End Tests

Validate:

### Employee Flow

View balances

Submit request

Observe optimistic update

Observe reconciliation

---

### Manager Flow

Review request

Approve request

Observe final state

---

### Conflict Flow

Balance changes externally

Approval fails

Conflict shown

---

# 16. Accessibility Requirements

The application must satisfy WCAG AA standards.

Required:

- Keyboard navigation
- Focus management
- Semantic HTML
- Screen reader support
- ARIA live regions for balance updates

---

# 17. Performance Requirements

Initial Page Load:

< 2 seconds

Optimistic Feedback:

< 100 milliseconds

Balance Reconciliation:

< 500 milliseconds perceived

Storybook Build:

< 60 seconds

---

# 18. Acceptance Criteria

The project is considered complete when:

- Employee view implemented
- Manager view implemented
- Mock HCM implemented
- Optimistic updates implemented
- Reconciliation implemented
- Rollback implemented
- Background refresh implemented
- Storybook coverage completed
- Unit tests completed
- Integration tests completed
- End-to-end tests completed
- Accessibility requirements met
- Performance requirements met

---

# 19. Guiding Principle

Speed is optimistic.

Truth is authoritative.

The frontend may predict the future.

Only HCM may define reality.

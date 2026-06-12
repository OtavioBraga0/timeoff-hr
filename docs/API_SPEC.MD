# ExampleHR Time-Off Platform

## API Specification

Version: 1.0

---

# 1. Overview

This document defines the API contracts used by the ExampleHR frontend.

The APIs simulate an external HCM (Human Capital Management) system.

The HCM system is considered the authoritative source of truth.

The frontend must never assume cached values are correct without verification.

---

# 2. Base URL

Development:

```http
/api/hcm
```

---

# 3. Domain Models

## Employee

```ts
type Employee = {
  id: string;
  name: string;
};
```

---

## Balance

```ts
type Balance = {
  employeeId: string;
  employeeName: string;

  locationId: string;
  locationName: string;

  availableDays: number;

  version: number;

  lastSyncedAt: string;
};
```

---

## Time Off Request

```ts
type TimeOffRequest = {
  id: string;

  employeeId: string;

  locationId: string;

  requestedDays: number;

  status: "pending" | "approved" | "denied";

  createdAt: string;
};
```

---

# 4. Error Response Format

All errors must follow the same structure.

```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Not enough balance available."
  }
}
```

---

# 5. Success Response Format

```json
{
  "success": true,
  "data": {}
}
```

---

# 6. Get All Balances

Used for initial application hydration.

---

## Endpoint

```http
GET /api/hcm/balances
```

---

## Response

```json
{
  "success": true,
  "data": [
    {
      "employeeId": "emp-1",
      "employeeName": "John Doe",
      "locationId": "ny",
      "locationName": "New York",
      "availableDays": 10,
      "version": 1,
      "lastSyncedAt": "2026-01-01T00:00:00Z"
    }
  ]
}
```

---

## Purpose

This endpoint is optimized for:

- Initial hydration
- Full refresh
- Periodic reconciliation

This endpoint is expensive.

It should not be used for real-time updates.

---

# 7. Get Single Balance

Authoritative balance lookup.

---

## Endpoint

```http
GET /api/hcm/balance
```

---

## Query Params

```http
employeeId
locationId
```

---

## Example

```http
GET /api/hcm/balance?employeeId=emp-1&locationId=ny
```

---

## Response

```json
{
  "success": true,
  "data": {
    "employeeId": "emp-1",
    "locationId": "ny",
    "availableDays": 10,
    "version": 4,
    "lastSyncedAt": "2026-01-01T00:00:00Z"
  }
}
```

---

## Purpose

This endpoint is considered authoritative.

Every reconciliation must use this endpoint.

Every approval validation must use this endpoint.

---

# 8. Submit Time-Off Request

Creates a time-off request.

---

## Endpoint

```http
POST /api/hcm/request
```

---

## Request

```json
{
  "employeeId": "emp-1",
  "locationId": "ny",
  "requestedDays": 2
}
```

---

## Success Response

```json
{
  "success": true,
  "data": {
    "requestId": "req-123",
    "status": "pending"
  }
}
```

---

# 9. Request Validation Rules

Reject when:

- employee does not exist
- location does not exist
- requestedDays <= 0
- balance is insufficient

---

# 10. Insufficient Balance Response

HTTP Status

```http
409 Conflict
```

Response

```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Not enough balance available."
  }
}
```

---

# 11. Invalid Location Response

HTTP Status

```http
400 Bad Request
```

Response

```json
{
  "success": false,
  "error": {
    "code": "INVALID_LOCATION",
    "message": "Location not found."
  }
}
```

---

# 12. Get Pending Requests

Used by manager view.

---

## Endpoint

```http
GET /api/hcm/requests
```

---

## Response

```json
{
  "success": true,
  "data": [
    {
      "id": "req-123",
      "employeeId": "emp-1",
      "locationId": "ny",
      "requestedDays": 2,
      "status": "pending"
    }
  ]
}
```

---

# 13. Approve Request

Used by managers.

---

## Endpoint

```http
POST /api/hcm/approve
```

---

## Request

```json
{
  "requestId": "req-123"
}
```

---

## Success Response

```json
{
  "success": true,
  "data": {
    "requestId": "req-123",
    "status": "approved"
  }
}
```

---

# 14. Deny Request

---

## Endpoint

```http
POST /api/hcm/deny
```

---

## Request

```json
{
  "requestId": "req-123"
}
```

---

## Response

```json
{
  "success": true,
  "data": {
    "requestId": "req-123",
    "status": "denied"
  }
}
```

---

# 15. Conflict Response

The HCM may detect a balance conflict.

HTTP Status

```http
409 Conflict
```

Response

```json
{
  "success": false,
  "error": {
    "code": "BALANCE_CONFLICT",
    "message": "Balance changed before approval."
  }
}
```

---

# 16. Chaos Engine

The mock HCM must simulate production issues.

Purpose:

Validate frontend resiliency.

---

# 17. Anniversary Bonus Event

Every 30 seconds:

```ts
availableDays += 5;
version += 1;
```

or trigger manually.

---

## Expected Effect

Frontend polling should detect:

- balance increase
- version change

and update UI.

---

# 18. Silent Failure Mode

Probability:

```ts
5%
```

Behavior:

API returns success.

No data is persisted.

Example:

```json
{
  "success": true,
  "data": {
    "requestId": "req-123",
    "status": "pending"
  }
}
```

but:

- request is never stored
- balance never changes

Frontend reconciliation should detect this.

---

# 19. Conflict Mode

Probability:

```ts
10%
```

Behavior:

Return BALANCE_CONFLICT.

Used to validate rollback behavior.

---

# 20. Slow Network Simulation

Random latency:

```ts
0 - 5000ms
```

Applied to:

- requests
- approvals
- balance reads

---

# 21. Data Persistence

Mock backend should maintain state in memory.

Suggested structure:

```ts
balances[]
requests[]
employees[]
```

The state should survive during application runtime.

No database required.

---

# 22. Versioning Strategy

Every balance contains:

```ts
version: number;
```

Whenever balance changes:

```ts
version += 1;
```

Examples:

- request approval
- anniversary bonus
- manual adjustment

The frontend uses version numbers to detect stale data.

---

# 23. Reconciliation Contract

After every mutation the frontend must:

1. Call authoritative balance endpoint
2. Compare expected state
3. Compare version
4. Resolve inconsistencies

Possible outcomes:

- confirmed
- rollback
- conflict

This behavior is mandatory.

---

# 24. API Design Principles

The API intentionally behaves imperfectly.

The frontend is expected to handle:

- stale data
- eventual consistency
- conflicts
- silent failures
- delayed responses

The purpose of the project is not CRUD implementation.

The purpose is validating resilient frontend architecture under unreliable backend conditions.

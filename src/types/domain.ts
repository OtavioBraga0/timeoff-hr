/**
 * Domain Types
 *
 * Core domain models representing business entities.
 * These types are derived from the HCM system and represent
 * the authoritative state of the system.
 */

/**
 * Employee
 * Represents a user in the system
 */
export type Employee = {
  id: string;
  name: string;
};

/**
 * Balance
 * Represents the time-off balance for an employee at a specific location
 *
 * version: Incremented by HCM on each change, used for conflict detection
 * lastSyncedAt: ISO timestamp when this balance was last verified with HCM
 */
export type Balance = {
  employeeId: string;
  employeeName: string;
  locationId: string;
  locationName: string;
  availableDays: number;
  version: number;
  lastSyncedAt: string; // ISO 8601 timestamp
};

/**
 * RequestStatus
 * Represents the lifecycle state of a time-off request
 */
export enum RequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  DENIED = 'denied',
}

/**
 * TimeOffRequest
 * Represents a time-off request submitted by an employee
 */
export type TimeOffRequest = {
  id: string;
  employeeId: string;
  locationId: string;
  requestedDays: number;
  status: RequestStatus;
  createdAt: string; // ISO 8601 timestamp
};

/**
 * BalanceSnapshot
 * Optimistic/cached representation of a balance with metadata
 * Used internally by the frontend for optimistic updates
 */
export type BalanceSnapshot = Balance & {
  syncStatus: 'fresh' | 'stale' | 'reconciling' | 'updated';
};

/**
 * RequestSnapshot
 * Extended request information with approval metadata
 */
export type RequestSnapshot = TimeOffRequest & {
  employeeName: string;
  locationName: string;
  currentBalance: number | null; // Queried at approval time
  balanceVersion: number | null; // Version at approval time
};

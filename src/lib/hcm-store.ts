/**
 * Mock HCM In-Memory Store
 *
 * Maintains state for the mock HCM backend.
 * This is the source of truth for all HCM data during development.
 */

import type { Balance, TimeOffRequest, Employee } from '@/types';
import { RequestStatus } from '@/types';

/**
 * In-memory data store for the mock HCM
 */
export class HcmStore {
  private employees: Map<string, Employee> = new Map();
  private locations: Map<string, string> = new Map(); // id -> name
  private balances: Map<string, Balance> = new Map(); // composite key: `${employeeId}:${locationId}`
  private requests: Map<string, TimeOffRequest> = new Map();
  private requestCounter: number = 1;

  constructor() {
    this.initializeDefaults();
  }

  /**
   * Initialize default employees and locations
   */
  private initializeDefaults(): void {
    // Default employees
    const defaultEmployees: Employee[] = [
      { id: 'emp-1', name: 'John Doe' },
      { id: 'emp-2', name: 'Jane Smith' },
      { id: 'emp-3', name: 'Mike Johnson' },
    ];

    defaultEmployees.forEach((emp) => {
      this.employees.set(emp.id, emp);
    });

    // Default locations
    const defaultLocations = new Map([
      ['ny', 'New York'],
      ['sf', 'San Francisco'],
      ['ch', 'Chicago'],
    ]);

    defaultLocations.forEach((name, id) => {
      this.locations.set(id, name);
    });

    // Default balances
    const defaultBalances: Balance[] = [
      {
        employeeId: 'emp-1',
        employeeName: 'John Doe',
        locationId: 'ny',
        locationName: 'New York',
        availableDays: 10,
        version: 1,
        lastSyncedAt: new Date().toISOString(),
      },
      {
        employeeId: 'emp-1',
        employeeName: 'John Doe',
        locationId: 'sf',
        locationName: 'San Francisco',
        availableDays: 5,
        version: 1,
        lastSyncedAt: new Date().toISOString(),
      },
      {
        employeeId: 'emp-2',
        employeeName: 'Jane Smith',
        locationId: 'ny',
        locationName: 'New York',
        availableDays: 8,
        version: 1,
        lastSyncedAt: new Date().toISOString(),
      },
      {
        employeeId: 'emp-3',
        employeeName: 'Mike Johnson',
        locationId: 'ch',
        locationName: 'Chicago',
        availableDays: 12,
        version: 1,
        lastSyncedAt: new Date().toISOString(),
      },
    ];

    defaultBalances.forEach((balance) => {
      const key = `${balance.employeeId}:${balance.locationId}`;
      this.balances.set(key, balance);
    });
  }

  /**
   * Get all balances
   */
  getAllBalances(): Balance[] {
    return Array.from(this.balances.values());
  }

  /**
   * Get a single balance
   */
  getBalance(employeeId: string, locationId: string): Balance | null {
    const key = `${employeeId}:${locationId}`;
    return this.balances.get(key) ?? null;
  }

  /**
   * Update a balance
   */
  updateBalance(balance: Balance): void {
    const key = `${balance.employeeId}:${balance.locationId}`;
    this.balances.set(key, {
      ...balance,
      lastSyncedAt: new Date().toISOString(),
    });
  }

  /**
   * Increment balance version and update available days
   */
  addBonusToBalance(employeeId: string, locationId: string, bonus: number): Balance | null {
    const key = `${employeeId}:${locationId}`;
    const balance = this.balances.get(key);
    if (!balance) return null;

    const updated = {
      ...balance,
      availableDays: balance.availableDays + bonus,
      version: balance.version + 1,
      lastSyncedAt: new Date().toISOString(),
    };

    this.balances.set(key, updated);
    return updated;
  }

  /**
   * Check if employee exists
   */
  employeeExists(employeeId: string): boolean {
    return this.employees.has(employeeId);
  }

  /**
   * Check if location exists
   */
  locationExists(locationId: string): boolean {
    return this.locations.has(locationId);
  }

  /**
   * Get employee name
   */
  getEmployeeName(employeeId: string): string | null {
    return this.employees.get(employeeId)?.name ?? null;
  }

  /**
   * Get location name
   */
  getLocationName(locationId: string): string | null {
    return this.locations.get(locationId) ?? null;
  }

  /**
   * Create a new request
   */
  createRequest(employeeId: string, locationId: string, requestedDays: number): TimeOffRequest {
    const id = `req-${this.requestCounter++}`;
    const request: TimeOffRequest = {
      id,
      employeeId,
      locationId,
      requestedDays,
      status: RequestStatus.PENDING,
      createdAt: new Date().toISOString(),
    };
    this.requests.set(id, request);
    return request;
  }

  /**
   * Get all requests
   */
  getAllRequests(): TimeOffRequest[] {
    return Array.from(this.requests.values());
  }

  /**
   * Get a single request
   */
  getRequest(requestId: string): TimeOffRequest | null {
    return this.requests.get(requestId) ?? null;
  }

  /**
   * Update request status
   */
  updateRequestStatus(
    requestId: string,
    status: 'pending' | 'approved' | 'denied'
  ): TimeOffRequest | null {
    const request = this.requests.get(requestId);
    if (!request) return null;

    // Map string to enum
    const statusEnum =
      status === 'pending'
        ? RequestStatus.PENDING
        : status === 'approved'
          ? RequestStatus.APPROVED
          : RequestStatus.DENIED;

    const updated: TimeOffRequest = { ...request, status: statusEnum };
    this.requests.set(requestId, updated);
    return updated;
  }
}

/**
 * Singleton instance of the HCM store
 */
let storeInstance: HcmStore | null = null;

/**
 * Get or create the HCM store instance
 */
export function getHcmStore(): HcmStore {
  if (!storeInstance) {
    storeInstance = new HcmStore();
  }
  return storeInstance;
}

/**
 * Reset the store (for testing)
 */
export function resetHcmStore(): void {
  storeInstance = new HcmStore();
}

/**
 * Reconciliation Service
 *
 * Validates optimistic updates against the authoritative HCM state.
 * This is the core service that prevents silent failures and ensures eventual consistency.
 */

import { getBalance } from './balance.service';
import type { ConflictInfo } from '@/types';

export enum ReconciliationOutcome {
  MATCH = 'match',
  MISMATCH = 'mismatch',
  CONFLICT = 'conflict',
  ERROR = 'error',
}

export type ReconciliationResult = {
  outcome: ReconciliationOutcome;
  authoritative?: {
    availableDays: number;
    version: number;
  };
  optimistic?: {
    availableDays: number;
    version: number;
  };
  conflict?: ConflictInfo;
  error?: string;
};

/**
 * Reconcile a balance after a mutation
 *
 * This function:
 * 1. Fetches the authoritative balance from HCM
 * 2. Compares it with the optimistic balance
 * 3. Detects conflicts or mismatches
 * 4. Returns the reconciliation result
 */
export async function reconcileBalance(
  employeeId: string,
  locationId: string,
  optimisticAvailableDays: number,
  optimisticVersion: number
): Promise<ReconciliationResult> {
  try {
    // Fetch authoritative balance
    const authoritative = await getBalance(employeeId, locationId);

    // Exact match - optimistic update confirmed
    if (
      authoritative.availableDays === optimisticAvailableDays &&
      authoritative.version === optimisticVersion
    ) {
      return {
        outcome: ReconciliationOutcome.MATCH,
        authoritative: {
          availableDays: authoritative.availableDays,
          version: authoritative.version,
        },
        optimistic: {
          availableDays: optimisticAvailableDays,
          version: optimisticVersion,
        },
      };
    }

    // Version mismatch - concurrent change detected
    if (authoritative.version !== optimisticVersion) {
      return {
        outcome: ReconciliationOutcome.CONFLICT,
        authoritative: {
          availableDays: authoritative.availableDays,
          version: authoritative.version,
        },
        optimistic: {
          availableDays: optimisticAvailableDays,
          version: optimisticVersion,
        },
        conflict: {
          type: 'version_mismatch',
          entityType: 'balance',
          entityId: `${employeeId}:${locationId}`,
          optimisticValue: optimisticVersion,
          authoritativeValue: authoritative.version,
        },
      };
    }

    // Value mismatch - optimistic update failed
    // This typically indicates a silent failure from the HCM
    if (authoritative.availableDays !== optimisticAvailableDays) {
      return {
        outcome: ReconciliationOutcome.MISMATCH,
        authoritative: {
          availableDays: authoritative.availableDays,
          version: authoritative.version,
        },
        optimistic: {
          availableDays: optimisticAvailableDays,
          version: optimisticVersion,
        },
        conflict: {
          type: 'value_mismatch',
          entityType: 'balance',
          entityId: `${employeeId}:${locationId}`,
          optimisticValue: optimisticAvailableDays,
          authoritativeValue: authoritative.availableDays,
        },
      };
    }

    // Should not reach here
    return {
      outcome: ReconciliationOutcome.MATCH,
      authoritative: {
        availableDays: authoritative.availableDays,
        version: authoritative.version,
      },
    };
  } catch (error) {
    console.error('Error reconciling balance:', error);
    return {
      outcome: ReconciliationOutcome.ERROR,
      error: error instanceof Error ? error.message : 'Unknown reconciliation error',
    };
  }
}

/**
 * Verify a request can be approved based on current balance
 * Called immediately before approving a request
 */
export async function verifyRequestApproval(
  employeeId: string,
  locationId: string,
  requestedDays: number
): Promise<{ approved: boolean; reason?: string }> {
  try {
    const balance = await getBalance(employeeId, locationId);

    if (balance.availableDays < requestedDays) {
      return {
        approved: false,
        reason: 'Insufficient balance',
      };
    }

    return {
      approved: true,
    };
  } catch (error) {
    console.error('Error verifying request approval:', error);
    return {
      approved: false,
      reason: 'Unable to verify balance',
    };
  }
}

/**
 * Detect if a balance changed due to external mutation
 * Used by polling to detect anniversary bonuses and other external changes
 */
export function detectExternalChange(
  previous: { availableDays: number; version: number },
  current: { availableDays: number; version: number }
): { changed: boolean; change?: ConflictInfo } {
  if (previous.version === current.version && previous.availableDays === current.availableDays) {
    return { changed: false };
  }

  if (previous.version !== current.version) {
    return {
      changed: true,
      change: {
        type: 'external_change',
        entityType: 'balance',
        entityId: 'unknown',
        optimisticValue: previous,
        authoritativeValue: current,
        externalChange: {
          source: 'polling',
          change: {
            versionChange: current.version - previous.version,
            balanceChange: current.availableDays - previous.availableDays,
          },
        },
      },
    };
  }

  return { changed: false };
}

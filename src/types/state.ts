/**
 * State Types
 *
 * Types for managing application state, reconciliation state,
 * and UI state transitions.
 */

import type { Balance, TimeOffRequest } from './domain';

/**
 * Sync State
 * Represents the synchronization status of a piece of data
 */
export enum SyncState {
  IDLE = 'idle',
  LOADING = 'loading',
  SYNCING = 'syncing',
  SUCCESS = 'success',
  ERROR = 'error',
}

/**
 * Balance Status
 * Represents the quality of balance data
 */
export enum BalanceStatus {
  FRESH = 'fresh', // Recently synced with HCM
  STALE = 'stale', // Has not been synced recently
  RECONCILING = 'reconciling', // Currently being verified
  UPDATED = 'updated', // Just updated after reconciliation
}

/**
 * Request Reconciliation State
 * Tracks the state of a request during optimistic update → reconciliation flow
 */
export enum RequestReconciliationState {
  INITIAL = 'initial',
  OPTIMISTIC_PENDING = 'optimistic_pending',
  RECONCILING = 'reconciling',
  CONFIRMED = 'confirmed',
  ROLLED_BACK = 'rolled_back',
  CONFLICT = 'conflict',
}

/**
 * Mutation State
 * Tracks the state of a mutation operation
 */
export type MutationState = {
  state: SyncState;
  error?: string;
  progress?: number;
};

/**
 * Balance State
 * Represents the full state of a balance including sync and reconciliation info
 */
export type BalanceState = Balance & {
  status: BalanceStatus;
  syncedAt: number; // Timestamp when last synced
  isSyncing: boolean;
  error?: string;
};

/**
 * Request State
 * Represents the full state of a request including reconciliation info
 */
export type RequestState = TimeOffRequest & {
  reconciliationState: RequestReconciliationState;
  optimisticBalance?: number;
  optimisticBalanceVersion?: number;
  conflictReason?: string;
  error?: string;
};

/**
 * Reconciliation Metadata
 * Used during reconciliation to track what happened
 */
export type ReconciliationMetadata = {
  reconciliationId: string;
  startedAt: number;
  completedAt?: number;
  type: 'balance' | 'request';
  targetId: string;
  outcome: 'match' | 'mismatch' | 'conflict' | 'error';
  details?: Record<string, unknown>;
};

/**
 * Optimistic Update Context
 * Context for handling optimistic updates and rollbacks
 */
export type OptimisticUpdateContext = {
  operationId: string;
  type: 'request_submit' | 'request_approve' | 'request_deny';
  optimisticData: Record<string, unknown>;
  previousData: Record<string, unknown>;
  rollbackNeeded: boolean;
};

/**
 * Conflict Information
 * Information about a conflict detected during reconciliation
 */
export type ConflictInfo = {
  type: 'version_mismatch' | 'value_mismatch' | 'external_change';
  entityType: 'balance' | 'request';
  entityId: string;
  optimisticValue: unknown;
  authoritativeValue: unknown;
  externalChange?: {
    source: string;
    change: unknown;
  };
};

/**
 * Notification
 * UI notification to display to the user
 */
export type Notification = {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number; // ms, undefined = persistent
  action?: {
    label: string;
    onClick: () => void;
  };
};

/**
 * Feature State
 * Overall state for a feature (employee or manager)
 */
export type FeatureState = {
  isLoading: boolean;
  isError: boolean;
  error?: string;
  data: Record<string, unknown>;
  metadata: {
    lastUpdated: number;
    updateCount: number;
  };
};

/**
 * Type Exports
 *
 * Centralized export of all application types.
 */

// Domain types
export type { Employee, Balance, TimeOffRequest, BalanceSnapshot, RequestSnapshot } from './domain';
export { RequestStatus } from './domain';

// API types
export type {
  ApiSuccessResponse,
  ApiErrorResponse,
  ApiResponse,
  GetBalancesResponse,
  GetBalanceResponse,
  SubmitRequestPayload,
  SubmitRequestResponse,
  GetRequestsResponse,
  ApproveRequestPayload,
  ApproveRequestResponse,
  DenyRequestPayload,
  DenyRequestResponse,
  GetBalanceQueryParams,
} from './api';

// Error types
export type {
  HcmErrorResponse,
  ApplicationError,
  ReconciliationError,
  MutationError,
  ErrorClassification,
} from './errors';
export { HcmErrorCode, AppErrorCode, ErrorSeverity } from './errors';
export {
  isHcmErrorCode,
  isAppErrorCode,
  classifyError,
  getErrorCode,
  getErrorMessage,
} from './errors';

// Validation types
export type {
  SubmitRequestInput,
  ApproveRequestInput,
  DenyRequestInput,
  ValidationResult,
} from './validation';
export { submitRequestSchema, approveRequestSchema, denyRequestSchema } from './validation';
export { validateSubmitRequest, validateApproveRequest, validateDenyRequest } from './validation';

// Query types
export { queryKeyFactory, mutationKeyFactory } from './queries';

// State types
export type {
  MutationState,
  BalanceState,
  RequestState,
  ReconciliationMetadata,
  OptimisticUpdateContext,
  ConflictInfo,
  Notification,
  FeatureState,
} from './state';
export { SyncState, BalanceStatus, RequestReconciliationState } from './state';

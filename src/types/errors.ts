/**
 * Error Types
 *
 * Comprehensive error handling types for the application.
 * Includes error codes, error structures, and error classification.
 */

/**
 * HCM Error Codes
 * Specific error codes returned by the HCM API
 */
export enum HcmErrorCode {
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  INVALID_LOCATION = 'INVALID_LOCATION',
  INVALID_EMPLOYEE = 'INVALID_EMPLOYEE',
  BALANCE_CONFLICT = 'BALANCE_CONFLICT',
  REQUEST_NOT_FOUND = 'REQUEST_NOT_FOUND',
  INVALID_REQUEST_STATUS = 'INVALID_REQUEST_STATUS',
}

/**
 * Application Error Codes
 * Errors originating from the frontend application
 */
export enum AppErrorCode {
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  PARSE_ERROR = 'PARSE_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  RECONCILIATION_FAILED = 'RECONCILIATION_FAILED',
  OPTIMISTIC_UPDATE_FAILED = 'OPTIMISTIC_UPDATE_FAILED',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

/**
 * Error Severity
 * Used to determine how to present errors to the user
 */
export enum ErrorSeverity {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical',
}

/**
 * HCM API Error Response
 * Structure of errors returned by the HCM endpoint
 */
export type HcmErrorResponse = {
  success: false;
  error: {
    code: HcmErrorCode | string;
    message: string;
  };
};

/**
 * Application Error
 * Structured error representation for application-level errors
 */
export type ApplicationError = {
  code: AppErrorCode | HcmErrorCode | string;
  message: string;
  severity: ErrorSeverity;
  metadata?: Record<string, unknown>;
  originalError?: Error;
};

/**
 * Reconciliation Error
 * Specific error type for reconciliation failures
 */
export type ReconciliationError = ApplicationError & {
  code: 'RECONCILIATION_FAILED' | string;
  reason: 'MISMATCH' | 'VERSION_CONFLICT' | 'MISSING_AUTHORITATIVE' | string;
  optimisticState?: Record<string, unknown>;
  authoritativeState?: Record<string, unknown>;
};

/**
 * Mutation Error
 * Errors that occur during mutations (submit, approve, deny)
 */
export type MutationError = ApplicationError & {
  code: HcmErrorCode | AppErrorCode | string;
  recoverable: boolean; // Whether the user can retry
  requiresManualIntervention: boolean;
};

/**
 * Type guard to check if an error is an HCM error code
 */
export function isHcmErrorCode(code: string): code is HcmErrorCode {
  return Object.values(HcmErrorCode).includes(code as HcmErrorCode);
}

/**
 * Type guard to check if an error is an app error code
 */
export function isAppErrorCode(code: string): code is AppErrorCode {
  return Object.values(AppErrorCode).includes(code as AppErrorCode);
}

/**
 * Error classification for UI handling
 */
export type ErrorClassification = {
  isNetworkError: boolean;
  isValidationError: boolean;
  isConflictError: boolean;
  isSilentFailure: boolean;
  isRecoverable: boolean;
};

/**
 * Classify an error for appropriate UI handling
 */
export function classifyError(error: unknown): ErrorClassification {
  const code = getErrorCode(error);

  return {
    isNetworkError: code === AppErrorCode.NETWORK_ERROR || code === AppErrorCode.TIMEOUT_ERROR,
    isValidationError: code === AppErrorCode.VALIDATION_ERROR || code === AppErrorCode.PARSE_ERROR,
    isConflictError: code === HcmErrorCode.BALANCE_CONFLICT,
    isSilentFailure: code === AppErrorCode.OPTIMISTIC_UPDATE_FAILED,
    isRecoverable: true, // Most errors are recoverable
  };
}

/**
 * Extract error code from various error types
 */
export function getErrorCode(error: unknown): string {
  if (error instanceof Error) {
    return error.name;
  }

  if (typeof error === 'object' && error !== null) {
    if ('code' in error) {
      return String(error.code);
    }
    if (
      'error' in error &&
      typeof error.error === 'object' &&
      error.error !== null &&
      'code' in error.error
    ) {
      return String(error.error.code);
    }
  }

  return AppErrorCode.UNKNOWN_ERROR;
}

/**
 * Extract error message from various error types
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'object' && error !== null) {
    if ('message' in error && typeof error.message === 'string') {
      return error.message;
    }
    if (
      'error' in error &&
      typeof error.error === 'object' &&
      error.error !== null &&
      'message' in error.error
    ) {
      return String(error.error.message);
    }
  }

  return 'An unexpected error occurred';
}

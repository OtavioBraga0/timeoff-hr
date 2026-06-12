/**
 * API Types
 *
 * Request and response types for communication with the HCM service.
 * These types correspond to the endpoints defined in docs/API_SPEC.md
 */

import type { Balance, TimeOffRequest, RequestStatus } from './domain';

/**
 * Generic API Response Wrapper
 * All API responses follow this structure
 */
export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
};

export type ApiErrorResponse = {
  success: false;
  error: {
    code: string;
    message: string;
  };
};

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

/**
 * Endpoint: GET /api/hcm/balances
 * Batch fetch of all balances for initial hydration
 */
export type GetBalancesResponse = ApiSuccessResponse<Balance[]>;

/**
 * Endpoint: GET /api/hcm/balance
 * Fetch a single authoritative balance
 * Query params: employeeId, locationId
 */
export type GetBalanceResponse = ApiSuccessResponse<{
  employeeId: string;
  locationId: string;
  availableDays: number;
  version: number;
  lastSyncedAt: string;
}>;

/**
 * Endpoint: POST /api/hcm/request
 * Submit a time-off request
 */
export type SubmitRequestPayload = {
  employeeId: string;
  locationId: string;
  requestedDays: number;
};

export type SubmitRequestResponse = ApiSuccessResponse<{
  requestId: string;
  status: RequestStatus;
}>;

/**
 * Endpoint: GET /api/hcm/requests
 * Fetch all pending requests (manager view)
 */
export type GetRequestsResponse = ApiSuccessResponse<TimeOffRequest[]>;

/**
 * Endpoint: POST /api/hcm/approve
 * Approve a time-off request
 */
export type ApproveRequestPayload = {
  requestId: string;
};

export type ApproveRequestResponse = ApiSuccessResponse<{
  requestId: string;
  status: RequestStatus;
}>;

/**
 * Endpoint: POST /api/hcm/deny
 * Deny a time-off request
 */
export type DenyRequestPayload = {
  requestId: string;
};

export type DenyRequestResponse = ApiSuccessResponse<{
  requestId: string;
  status: RequestStatus;
}>;

/**
 * Query string parameters for GET endpoints
 */
export type GetBalanceQueryParams = {
  employeeId: string;
  locationId: string;
};

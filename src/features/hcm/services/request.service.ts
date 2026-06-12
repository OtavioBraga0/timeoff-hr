/**
 * Request Service
 *
 * Handles all API interactions related to time-off requests.
 */

import type { TimeOffRequest, ApiResponse, SubmitRequestPayload } from '@/types';

const HCM_BASE_URL = '/api/hcm';

export type RequestServiceError = {
  code: string;
  message: string;
  statusCode?: number;
  originalError?: unknown;
};

/**
 * Submit a time-off request
 */
export async function submitRequest(payload: SubmitRequestPayload): Promise<{
  requestId: string;
  status: string;
}> {
  try {
    const response = await fetch(`${HCM_BASE_URL}/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    type ApiResp = ApiResponse<{ requestId: string; status: string }>;
    const data = (await response.json()) as ApiResp;

    if (!response.ok) {
      const error: RequestServiceError = {
        code: data.success ? 'UNKNOWN_ERROR' : data.error.code,
        message: data.success ? 'Unknown error' : data.error.message,
        statusCode: response.status,
      };
      throw error;
    }

    if (!data.success) {
      const error: RequestServiceError = {
        code: data.error.code,
        message: data.error.message,
        statusCode: response.status,
      };
      throw error;
    }

    return data.data;
  } catch (error) {
    console.error('Error submitting request:', error);

    // Re-throw if already a RequestServiceError
    if (error && typeof error === 'object' && 'code' in error) {
      throw error;
    }

    throw {
      code: 'NETWORK_ERROR',
      message: 'Failed to submit request',
      originalError: error,
    } as RequestServiceError;
  }
}

/**
 * Get all pending requests (for manager view)
 */
export async function getPendingRequests(): Promise<TimeOffRequest[]> {
  try {
    const response = await fetch(`${HCM_BASE_URL}/requests`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to fetch requests`);
    }

    type SuccessResponse = { success: true; data: TimeOffRequest[] };
    const data = (await response.json()) as SuccessResponse;

    return data.data;
  } catch (error) {
    console.error('Error fetching requests:', error);
    throw {
      code: 'NETWORK_ERROR',
      message: 'Failed to fetch requests',
      originalError: error,
    };
  }
}

/**
 * Approve a time-off request
 */
export async function approveRequest(requestId: string): Promise<{
  requestId: string;
  status: string;
}> {
  try {
    const response = await fetch(`${HCM_BASE_URL}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId }),
    });

    type ApiResp = ApiResponse<{ requestId: string; status: string }>;
    const data = (await response.json()) as ApiResp;

    if (!response.ok) {
      const error: RequestServiceError = {
        code: data.success ? 'UNKNOWN_ERROR' : data.error.code,
        message: data.success ? 'Unknown error' : data.error.message,
        statusCode: response.status,
      };
      throw error;
    }

    if (!data.success) {
      const error: RequestServiceError = {
        code: data.error.code,
        message: data.error.message,
        statusCode: response.status,
      };
      throw error;
    }

    return data.data;
  } catch (error) {
    console.error('Error approving request:', error);

    // Re-throw if already a RequestServiceError
    if (error && typeof error === 'object' && 'code' in error) {
      throw error;
    }

    throw {
      code: 'NETWORK_ERROR',
      message: 'Failed to approve request',
      originalError: error,
    } as RequestServiceError;
  }
}

/**
 * Deny a time-off request
 */
export async function denyRequest(requestId: string): Promise<{
  requestId: string;
  status: string;
}> {
  try {
    const response = await fetch(`${HCM_BASE_URL}/deny`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId }),
    });

    type ApiResp = ApiResponse<{ requestId: string; status: string }>;
    const data = (await response.json()) as ApiResp;

    if (!response.ok) {
      const error: RequestServiceError = {
        code: data.success ? 'UNKNOWN_ERROR' : data.error.code,
        message: data.success ? 'Unknown error' : data.error.message,
        statusCode: response.status,
      };
      throw error;
    }

    if (!data.success) {
      const error: RequestServiceError = {
        code: data.error.code,
        message: data.error.message,
        statusCode: response.status,
      };
      throw error;
    }

    return data.data;
  } catch (error) {
    console.error('Error denying request:', error);

    // Re-throw if already a RequestServiceError
    if (error && typeof error === 'object' && 'code' in error) {
      throw error;
    }

    throw {
      code: 'NETWORK_ERROR',
      message: 'Failed to deny request',
      originalError: error,
    } as RequestServiceError;
  }
}

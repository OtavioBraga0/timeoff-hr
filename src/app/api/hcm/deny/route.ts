/**
 * POST /api/hcm/deny
 *
 * Deny a time-off request
 */

import { NextRequest, NextResponse } from 'next/server';
import { getHcmStore } from '@/lib/hcm-store';
import { getChaosEngine } from '@/lib/chaos-engine';
import type { DenyRequestResponse, ApiErrorResponse } from '@/types';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Simulate latency
    const chaos = getChaosEngine();
    await chaos.addLatency();

    // Parse request body
    const body = await request.json();
    const { requestId } = body;

    // Validate input
    if (!requestId) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'Missing required field: requestId',
        },
      };
      return NextResponse.json(response, { status: 400 });
    }

    const store = getHcmStore();

    // Get the request
    const timeOffRequest = store.getRequest(requestId);
    if (!timeOffRequest) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'REQUEST_NOT_FOUND',
          message: 'Request not found',
        },
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Check if request is pending
    if (timeOffRequest.status !== 'pending') {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'INVALID_REQUEST_STATUS',
          message: `Request is already ${timeOffRequest.status}`,
        },
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Update request status
    const updated = store.updateRequestStatus(requestId, 'denied');
    if (!updated) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Request not found',
        },
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: DenyRequestResponse = {
      success: true,
      data: {
        requestId: updated.id,
        status: updated.status,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error denying request:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Internal server error',
        },
      },
      { status: 500 }
    );
  }
}

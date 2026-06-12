/**
 * POST /api/hcm/approve
 *
 * Approve a time-off request
 */

import { NextRequest, NextResponse } from 'next/server';
import { getHcmStore } from '@/lib/hcm-store';
import { getChaosEngine } from '@/lib/chaos-engine';
import type { ApproveRequestResponse, ApiErrorResponse } from '@/types';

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

    // Check for conflict
    if (chaos.shouldConflict()) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'BALANCE_CONFLICT',
          message: 'Balance changed before approval',
        },
      };
      return NextResponse.json(response, { status: 409 });
    }

    // Verify balance is sufficient at approval time
    const balance = store.getBalance(timeOffRequest.employeeId, timeOffRequest.locationId);
    if (!balance || balance.availableDays < timeOffRequest.requestedDays) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'INSUFFICIENT_BALANCE',
          message: 'Insufficient balance at approval time',
        },
      };
      return NextResponse.json(response, { status: 409 });
    }

    // Update request status
    const updated = store.updateRequestStatus(requestId, 'approved');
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

    const response: ApproveRequestResponse = {
      success: true,
      data: {
        requestId: updated.id,
        status: updated.status,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error approving request:', error);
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

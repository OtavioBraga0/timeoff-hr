/**
 * POST /api/hcm/request
 *
 * Submit a time-off request
 */

import { NextRequest, NextResponse } from 'next/server';
import { getHcmStore } from '@/lib/hcm-store';
import { getChaosEngine } from '@/lib/chaos-engine';
import type { SubmitRequestResponse, ApiErrorResponse } from '@/types';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Simulate latency
    const chaos = getChaosEngine();
    await chaos.addLatency();

    // Parse request body
    const body = await request.json();
    const { employeeId, locationId, requestedDays } = body;

    // Validate inputs
    if (!employeeId || !locationId || requestedDays === undefined) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'Missing required fields: employeeId, locationId, requestedDays',
        },
      };
      return NextResponse.json(response, { status: 400 });
    }

    if (typeof requestedDays !== 'number' || requestedDays <= 0) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'requestedDays must be a positive number',
        },
      };
      return NextResponse.json(response, { status: 400 });
    }

    const store = getHcmStore();

    // Check if employee exists
    if (!store.employeeExists(employeeId)) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'INVALID_EMPLOYEE',
          message: 'Employee not found',
        },
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if location exists
    if (!store.locationExists(locationId)) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'INVALID_LOCATION',
          message: 'Location not found',
        },
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check balance
    const balance = store.getBalance(employeeId, locationId);
    if (!balance) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'BALANCE_NOT_FOUND',
          message: 'No balance found for this employee and location',
        },
      };
      return NextResponse.json(response, { status: 404 });
    }

    if (balance.availableDays < requestedDays) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'INSUFFICIENT_BALANCE',
          message: 'Not enough balance available',
        },
      };
      return NextResponse.json(response, { status: 409 });
    }

    // Check for conflict
    if (chaos.shouldConflict()) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'BALANCE_CONFLICT',
          message: 'Balance changed before processing request',
        },
      };
      return NextResponse.json(response, { status: 409 });
    }

    // Create request
    const newRequest = store.createRequest(employeeId, locationId, requestedDays);

    // Check for silent failure (return success but don't actually deduct)
    if (chaos.shouldSilentlyFail()) {
      // Return success response but don't actually deduct from balance
      const response: SubmitRequestResponse = {
        success: true,
        data: {
          requestId: newRequest.id,
          status: newRequest.status,
        },
      };
      return NextResponse.json(response);
    }

    // Deduct from balance on success
    const updatedBalance = {
      ...balance,
      availableDays: balance.availableDays - requestedDays,
      version: balance.version + 1,
    };
    store.updateBalance(updatedBalance);

    const response: SubmitRequestResponse = {
      success: true,
      data: {
        requestId: newRequest.id,
        status: newRequest.status,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error submitting request:', error);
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

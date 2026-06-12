/**
 * GET /api/hcm/balance
 *
 * Fetch a single authoritative balance
 * Query params: employeeId, locationId
 */

import { NextRequest, NextResponse } from 'next/server';
import { getHcmStore } from '@/lib/hcm-store';
import { getChaosEngine } from '@/lib/chaos-engine';
import type { GetBalanceResponse, ApiErrorResponse } from '@/types';

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    // Simulate latency
    const chaos = getChaosEngine();
    await chaos.addLatency();

    // Get query parameters
    const employeeId = request.nextUrl.searchParams.get('employeeId');
    const locationId = request.nextUrl.searchParams.get('locationId');

    // Validate parameters
    if (!employeeId || !locationId) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'Missing required parameters: employeeId, locationId',
        },
      };
      return NextResponse.json(response, { status: 400 });
    }

    const store = getHcmStore();

    // Check if employee and location exist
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

    // Get balance
    const balance = store.getBalance(employeeId, locationId);

    if (!balance) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'BALANCE_NOT_FOUND',
          message: 'Balance not found for this employee and location',
        },
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Return only the fields needed (excludes employee/location names)
    const response: GetBalanceResponse = {
      success: true,
      data: {
        employeeId: balance.employeeId,
        locationId: balance.locationId,
        availableDays: balance.availableDays,
        version: balance.version,
        lastSyncedAt: balance.lastSyncedAt,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching balance:', error);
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

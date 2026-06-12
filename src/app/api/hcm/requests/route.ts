/**
 * GET /api/hcm/requests
 *
 * Fetch all pending requests (for manager view)
 */

import { NextRequest, NextResponse } from 'next/server';
import { getHcmStore } from '@/lib/hcm-store';
import { getChaosEngine } from '@/lib/chaos-engine';
import type { GetRequestsResponse } from '@/types';

export async function GET(_request: NextRequest): Promise<NextResponse> {
  try {
    // Simulate latency
    const chaos = getChaosEngine();
    await chaos.addLatency();

    const store = getHcmStore();
    const allRequests = store.getAllRequests();

    // Filter to pending requests only
    const pendingRequests = allRequests.filter((r) => r.status === 'pending');

    const response: GetRequestsResponse = {
      success: true,
      data: pendingRequests,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching requests:', error);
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

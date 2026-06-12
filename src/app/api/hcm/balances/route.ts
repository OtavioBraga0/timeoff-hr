/**
 * GET /api/hcm/balances
 *
 * Fetch all balances for initial hydration
 */

import { NextRequest, NextResponse } from 'next/server';
import { getHcmStore } from '@/lib/hcm-store';
import { getChaosEngine } from '@/lib/chaos-engine';
import type { GetBalancesResponse } from '@/types';

export async function GET(_request: NextRequest): Promise<NextResponse> {
  try {
    // Simulate latency
    const chaos = getChaosEngine();
    await chaos.addLatency();

    // Get all balances
    const store = getHcmStore();
    const balances = store.getAllBalances();

    // Apply anniversary bonus if triggered
    if (chaos.shouldTriggerAnniversaryBonus()) {
      const bonus = chaos.getAnniversaryBonusAmount();
      // Apply bonus to first balance as example
      if (balances.length > 0) {
        const first = balances[0];
        store.addBonusToBalance(first.employeeId, first.locationId, bonus);
      }
    }

    const response: GetBalancesResponse = {
      success: true,
      data: store.getAllBalances(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching balances:', error);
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

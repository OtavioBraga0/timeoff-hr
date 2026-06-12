/**
 * Balance Service
 *
 * Handles all API interactions related to balances.
 * This is the only place in the application that should call fetch for balance endpoints.
 */

import type { Balance } from '@/types';

const HCM_BASE_URL = '/api/hcm';

/**
 * Get all balances for initial hydration
 */
export async function getAllBalances(): Promise<Balance[]> {
  try {
    const response = await fetch(`${HCM_BASE_URL}/balances`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to fetch balances`);
    }

    type SuccessResponse = { success: true; data: Balance[] };
    const data = (await response.json()) as SuccessResponse;

    return data.data;
  } catch (error) {
    console.error('Error fetching all balances:', error);
    throw {
      code: 'NETWORK_ERROR',
      message: 'Failed to fetch balances',
      originalError: error,
    };
  }
}

/**
 * Get a single authoritative balance
 * This endpoint is considered the source of truth for reconciliation
 */
export async function getBalance(employeeId: string, locationId: string): Promise<Balance> {
  try {
    const params = new URLSearchParams({
      employeeId,
      locationId,
    });

    const response = await fetch(`${HCM_BASE_URL}/balance?${params.toString()}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      if (response.status === 400 || response.status === 404) {
        type ErrorResponse = { success: false; error: { message: string } };
        const data = (await response.json()) as ErrorResponse;
        throw new Error(data.error.message);
      }
      throw new Error(`HTTP ${response.status}: Failed to fetch balance`);
    }

    type SuccessResponse = {
      success: true;
      data: Balance;
    };
    const data = (await response.json()) as SuccessResponse;

    return data.data;
  } catch (error) {
    console.error('Error fetching balance:', error);
    throw {
      code: 'NETWORK_ERROR',
      message: 'Failed to fetch balance',
      originalError: error,
    };
  }
}

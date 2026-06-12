'use client';

import React from 'react';
import { BalanceCard } from './BalanceCard';
import type { Balance } from '@/types';

interface BalanceListProps {
  balances: Balance[];
}

/**
 * BalanceList - Displays all employee balances
 * Groups by location and shows staleness indicators
 */
export function BalanceList({ balances }: BalanceListProps): React.ReactElement {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Your Balances</h1>

      {balances.length === 0 ? (
        <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-500">
          No balances available
        </div>
      ) : (
        <div data-testid="balance-list" className="space-y-3">
          {balances.map((balance) => (
            <BalanceCard key={`${balance.employeeId}-${balance.locationId}`} balance={balance} />
          ))}
        </div>
      )}
    </div>
  );
}

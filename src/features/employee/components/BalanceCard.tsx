'use client';

import React from 'react';
import { useBalance } from '@/features/balances/hooks/useBalance';
import type { Balance } from '@/types';

interface BalanceCardProps {
  balance: Balance;
}

/**
 * BalanceCard - Displays single balance with staleness indicator
 * Shows available days and last sync time
 */
export function BalanceCard({ balance }: BalanceCardProps): React.ReactElement {
  const balanceQuery = useBalance(balance.employeeId, balance.locationId, {
    enabled: true,
    pollingEnabled: true,
  });

  const displayBalance = balanceQuery.balance || balance;
  const status = balanceQuery.status || 'fresh';
  const isLoading = balanceQuery.isLoading;

  const getStatusColor = (stat: string) => {
    switch (stat) {
      case 'stale':
        return 'bg-yellow-50 border-yellow-200';
      case 'reconciling':
        return 'bg-blue-50 border-blue-200';
      case 'updated':
        return 'bg-green-50 border-green-200';
      default:
        return 'bg-white border-gray-200';
    }
  };

  const getStatusBadge = (stat: string) => {
    switch (stat) {
      case 'stale':
        return (
          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">Stale</span>
        );
      case 'reconciling':
        return (
          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded animate-pulse">
            Reconciling
          </span>
        );
      case 'updated':
        return (
          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Updated</span>
        );
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">Fresh</span>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div
      data-testid="balance-card"
      className={`p-4 border rounded-lg transition-colors ${getStatusColor(status)} ${
        isLoading ? 'opacity-75' : ''
      }`}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-gray-900" data-testid="location-name">
            {displayBalance.locationName}
          </h3>
          <p className="text-sm text-gray-500">v{displayBalance.version}</p>
        </div>
        <div>{getStatusBadge(status)}</div>
      </div>

      <div className="flex justify-between items-center">
        <div>
          <p className="text-3xl font-bold text-blue-600" data-testid="available-days">
            {displayBalance.availableDays}
          </p>
          <p className="text-sm text-gray-600">available days</p>
        </div>

        <div className="text-right text-sm">
          <p className="text-gray-600">Last sync</p>
          <p className="text-gray-500">{formatDate(displayBalance.lastSyncedAt)}</p>
        </div>
      </div>
    </div>
  );
}

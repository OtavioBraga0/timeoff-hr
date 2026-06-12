'use client';

import React from 'react';
import { useBalances } from '@/features/balances/hooks/useBalances';
import { BalanceList } from './BalanceList';
import { RequestForm } from './RequestForm';

/**
 * EmployeePage - Main employee experience
 * Displays balances and provides request submission form
 */
export function EmployeePage(): React.ReactElement {
  const { data: balances, isLoading, isError, error } = useBalances();

  if (isLoading) {
    return (
      <div className="space-y-4 p-6">
        <div className="h-8 bg-gray-200 rounded animate-pulse w-48" />
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <h2 className="text-lg font-semibold text-red-900 mb-2">Error Loading Balances</h2>
        <p className="text-red-700">{error instanceof Error ? error.message : 'Unknown error'}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!balances || balances.length === 0) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">No balances found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      {/* Left column: Balances */}
      <div className="lg:col-span-2">
        <BalanceList balances={balances} />
      </div>

      {/* Right column: Request Form */}
      <div className="lg:col-span-1">
        <RequestForm />
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { useApproveRequest } from '@/features/requests/hooks/useApproveRequest';
import { useDenyRequest } from '@/features/requests/hooks/useDenyRequest';
import { useBalance } from '@/features/balances/hooks/useBalance';
import type { TimeOffRequest } from '@/types';

interface RequestRowProps {
  request: TimeOffRequest;
}

/**
 * RequestRow - Single request row with approval/denial actions
 * Shows request details and current balance for revalidation
 */
export function RequestRow({ request }: RequestRowProps): React.ReactElement {
  const [showDetails, setShowDetails] = useState(false);
  const approveRequest = useApproveRequest();
  const denyRequest = useDenyRequest();

  const { data: balance } = useBalance(request.employeeId, request.locationId, {
    enabled: showDetails,
  });

  const handleApprove = async () => {
    try {
      await approveRequest.mutateAsync(request.id);
    } catch {
      // Error is already handled and displayed via hasError state
    }
  };

  const handleDeny = async () => {
    try {
      await denyRequest.mutateAsync(request.id);
    } catch {
      // Error is already handled and displayed via hasError state
    }
  };

  const isProcessing = approveRequest.isPending || denyRequest.isPending;
  const hasError: Error | null = (approveRequest.error || denyRequest.error) as Error | null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div data-testid="request-row" className="bg-white border border-gray-200 rounded-lg p-4">
      {hasError && (
        <div
          data-testid="error"
          className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-red-800 text-sm"
        >
          {hasError instanceof Error ? hasError.message : 'Action failed'}
        </div>
      )}

      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <p data-testid="employee-name" className="font-medium text-gray-900">
            {request.employeeId} • {request.locationId.toUpperCase()}
          </p>
          <p data-testid="days-requested" className="text-sm text-gray-600">
            {request.requestedDays} day{request.requestedDays !== 1 ? 's' : ''} • Submitted{' '}
            {formatDate(request.createdAt)}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-900 border border-gray-300 rounded hover:bg-gray-200 transition-colors font-medium"
          >
            {showDetails ? 'Hide' : 'Details'}
          </button>

          <button
            onClick={handleApprove}
            disabled={isProcessing}
            className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400 transition-colors font-medium"
          >
            {approveRequest.isPending ? '...' : 'Approve'}
          </button>

          <button
            onClick={handleDeny}
            disabled={isProcessing}
            className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-gray-400 transition-colors font-medium"
          >
            {denyRequest.isPending ? '...' : 'Deny'}
          </button>
        </div>
      </div>

      {showDetails && balance && (
        <div data-testid="request-details" className="mt-3 pt-3 border-t border-gray-200">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Available Balance</p>
              <p data-testid="current-balance" className="font-semibold text-gray-900">
                {balance.availableDays} days
              </p>
            </div>
            <div>
              <p className="text-gray-600">Version</p>
              <p className="font-semibold text-gray-900">v{balance.version}</p>
            </div>
            <div className="col-span-2">
              <p className="text-gray-600">Last Synced</p>
              <p className="text-xs text-gray-500">
                {new Date(balance.lastSyncedAt).toLocaleTimeString()}
              </p>
            </div>
          </div>

          {balance.availableDays < request.requestedDays && (
            <div
              data-testid="insufficient-balance"
              className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-red-800 text-xs"
            >
              ⚠️ Insufficient balance! Employee has {balance.availableDays} days but is requesting{' '}
              {request.requestedDays}.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

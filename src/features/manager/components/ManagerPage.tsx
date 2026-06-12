'use client';

import React from 'react';
import { useRequests } from '@/features/requests/hooks/useRequests';
import { ApprovalQueue } from './ApprovalQueue';

/**
 * ManagerPage - Main manager experience
 * Displays pending requests for approval
 */
export function ManagerPage(): React.ReactElement {
  const { data: requests, isLoading, isError, error } = useRequests();

  if (isLoading) {
    return (
      <div className="space-y-4 p-6">
        <div className="h-8 bg-gray-200 rounded animate-pulse w-48" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <h2 className="text-lg font-semibold text-red-900 mb-2">Error Loading Requests</h2>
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

  return (
    <div className="p-6">
      <h1 data-testid="manager-title" className="text-2xl font-bold text-gray-900 mb-6">
        Pending Requests
      </h1>
      <ApprovalQueue requests={requests || []} />
    </div>
  );
}

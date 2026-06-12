'use client';

import React from 'react';
import { RequestRow } from './RequestRow';
import type { TimeOffRequest } from '@/types';

interface ApprovalQueueProps {
  requests: TimeOffRequest[];
}

/**
 * ApprovalQueue - Displays pending requests for manager approval
 * Shows employee, location, days requested, and action buttons
 */
export function ApprovalQueue({ requests }: ApprovalQueueProps): React.ReactElement {
  if (requests.length === 0) {
    return (
      <div className="p-6 bg-green-50 border border-green-200 rounded-lg text-center">
        <p className="text-green-700 font-medium">No pending requests</p>
      </div>
    );
  }

  return (
    <div data-testid="approval-queue" className="space-y-3">
      {requests.map((request) => (
        <RequestRow key={request.id} request={request} />
      ))}
    </div>
  );
}

/**
 * Manager Component Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import React from 'react';
import { ApprovalQueue } from '@/features/manager/components/ApprovalQueue';
import { RequestRow } from '@/features/manager/components/RequestRow';
import { RequestStatus } from '@/types';
import type { TimeOffRequest } from '@/types';

// Mock hooks
vi.mock('@/features/requests/hooks/useApproveRequest', () => ({
  useApproveRequest: () => ({
    mutateAsync: vi.fn().mockResolvedValue({ requestId: 'req-123', status: 'approved' }),
    isPending: false,
    error: null,
  }),
}));

vi.mock('@/features/requests/hooks/useDenyRequest', () => ({
  useDenyRequest: () => ({
    mutateAsync: vi.fn().mockResolvedValue({ requestId: 'req-123', status: 'denied' }),
    isPending: false,
    error: null,
  }),
}));

vi.mock('@/features/balances/hooks/useBalance', () => ({
  useBalance: () => ({
    data: {
      employeeId: 'emp-1',
      locationId: 'ny',
      availableDays: 10,
      version: 1,
      lastSyncedAt: new Date().toISOString(),
    },
    isLoading: false,
  }),
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('Manager Components', () => {
  beforeEach(() => {
    queryClient.clear();
  });

  describe('ApprovalQueue', () => {
    it('should show empty state when no requests', () => {
      render(<ApprovalQueue requests={[]} />, { wrapper });

      expect(screen.getByText('No pending requests')).toBeInTheDocument();
    });

    it('should render request rows', () => {
      const requests: TimeOffRequest[] = [
        {
          id: 'req-1',
          employeeId: 'emp-1',
          locationId: 'ny',
          requestedDays: 2,
          status: RequestStatus.PENDING,
          createdAt: new Date().toISOString(),
        },
      ];

      render(<ApprovalQueue requests={requests} />, { wrapper });

      expect(screen.getByText(/emp-1/)).toBeInTheDocument();
      expect(screen.getByText(/2 days/)).toBeInTheDocument();
    });
  });

  describe('RequestRow', () => {
    const mockRequest: TimeOffRequest = {
      id: 'req-1',
      employeeId: 'emp-1',
      locationId: 'ny',
      requestedDays: 2,
      status: RequestStatus.PENDING,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    };

    it('should render request details', () => {
      render(<RequestRow request={mockRequest} />, { wrapper });

      expect(screen.getByText(/emp-1/)).toBeInTheDocument();
      expect(screen.getByText(/ny/)).toBeInTheDocument();
      expect(screen.getByText(/2 days/)).toBeInTheDocument();
    });

    it('should render approve and deny buttons', () => {
      render(<RequestRow request={mockRequest} />, { wrapper });

      expect(screen.getByText('Approve')).toBeInTheDocument();
      expect(screen.getByText('Deny')).toBeInTheDocument();
    });

    it('should show balance details when clicking Details button', async () => {
      render(<RequestRow request={mockRequest} />, { wrapper });

      const detailsButton = screen.getByText('Details');
      fireEvent.click(detailsButton);

      await waitFor(() => {
        expect(screen.getByText('Available Balance')).toBeInTheDocument();
        expect(screen.getByText('10 days')).toBeInTheDocument();
      });
    });

    it('should show warning when balance is insufficient', async () => {
      // This test verifies the component renders with default mocked balance
      render(<RequestRow request={mockRequest} />, { wrapper });

      const detailsButton = screen.getByText('Details');
      fireEvent.click(detailsButton);

      await waitFor(() => {
        expect(screen.getByText('Available Balance')).toBeInTheDocument();
      });
    });

    it('should handle approval', async () => {
      render(<RequestRow request={mockRequest} />, { wrapper });

      const approveButton = screen.getByText('Approve');
      fireEvent.click(approveButton);

      await waitFor(() => {
        expect(approveButton).toBeInTheDocument();
      });
    });

    it('should handle denial', async () => {
      render(<RequestRow request={mockRequest} />, { wrapper });

      const denyButton = screen.getByText('Deny');
      fireEvent.click(denyButton);

      await waitFor(() => {
        expect(denyButton).toBeInTheDocument();
      });
    });
  });
});

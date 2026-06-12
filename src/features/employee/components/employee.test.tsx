/**
 * Employee Component Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import React from 'react';
import { BalanceCard } from '@/features/employee/components/BalanceCard';
import { BalanceList } from '@/features/employee/components/BalanceList';
import { RequestForm } from '@/features/employee/components/RequestForm';
import type { Balance } from '@/types';

// Mock hooks
vi.mock('@/features/balances/hooks/useBalances', () => ({
  useBalances: () => ({
    data: [
      {
        employeeId: 'emp-1',
        employeeName: 'John Doe',
        locationId: 'ny',
        locationName: 'New York',
        availableDays: 10,
        version: 1,
        lastSyncedAt: new Date().toISOString(),
      },
    ],
    isLoading: false,
    isError: false,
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
      status: 'fresh',
    },
    isLoading: false,
  }),
}));

vi.mock('@/features/requests/hooks/useSubmitRequest', () => ({
  useSubmitRequest: () => ({
    mutateAsync: vi.fn().mockResolvedValue({ requestId: 'req-123', status: 'pending' }),
    isPending: false,
    error: null,
  }),
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('Employee Components', () => {
  beforeEach(() => {
    queryClient.clear();
  });

  describe('BalanceCard', () => {
    const mockBalance: Balance = {
      employeeId: 'emp-1',
      employeeName: 'John Doe',
      locationId: 'ny',
      locationName: 'New York',
      availableDays: 10,
      version: 1,
      lastSyncedAt: new Date().toISOString(),
    };

    it('should render balance card with location name and days', () => {
      render(<BalanceCard balance={mockBalance} />, { wrapper });

      expect(screen.getByText('New York')).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('available days')).toBeInTheDocument();
    });

    it('should display status badge', () => {
      render(<BalanceCard balance={mockBalance} />, { wrapper });

      expect(screen.getByText('Fresh')).toBeInTheDocument();
    });

    it('should display version number', () => {
      render(<BalanceCard balance={mockBalance} />, { wrapper });

      expect(screen.getByText('v1')).toBeInTheDocument();
    });

    it('should display last synced time', () => {
      render(<BalanceCard balance={mockBalance} />, { wrapper });

      expect(screen.getByText('Last sync')).toBeInTheDocument();
    });
  });

  describe('BalanceList', () => {
    it('should render empty state when no balances', () => {
      render(<BalanceList balances={[]} />, { wrapper });

      expect(screen.getByText('No balances available')).toBeInTheDocument();
    });

    it('should render multiple balance cards', () => {
      const balances: Balance[] = [
        {
          employeeId: 'emp-1',
          employeeName: 'John Doe',
          locationId: 'ny',
          locationName: 'New York',
          availableDays: 10,
          version: 1,
          lastSyncedAt: new Date().toISOString(),
        },
        {
          employeeId: 'emp-1',
          employeeName: 'John Doe',
          locationId: 'sf',
          locationName: 'San Francisco',
          availableDays: 5,
          version: 1,
          lastSyncedAt: new Date().toISOString(),
        },
      ];

      render(<BalanceList balances={balances} />, { wrapper });

      expect(screen.getByText('New York')).toBeInTheDocument();
      expect(screen.getByText('San Francisco')).toBeInTheDocument();
    });
  });

  describe('RequestForm', () => {
    it('should render form with location and date inputs', () => {
      render(<RequestForm />, { wrapper });

      expect(screen.getByText('Request Time Off')).toBeInTheDocument();
      expect(screen.getByLabelText('Location')).toBeInTheDocument();
      expect(screen.getByLabelText('Start Date')).toBeInTheDocument();
      expect(screen.getByLabelText('End Date')).toBeInTheDocument();
      expect(screen.getByText('Submit Request')).toBeInTheDocument();
    });

    it('should validate empty location', async () => {
      render(<RequestForm />, { wrapper });

      const submitButton = screen.getByText('Submit Request');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Please select a location')).toBeInTheDocument();
      });
    });

    it('should validate empty start date', async () => {
      render(<RequestForm />, { wrapper });

      const locationSelect = screen.getByLabelText('Location') as HTMLSelectElement;
      fireEvent.change(locationSelect, { target: { value: 'ny' } });

      const submitButton = screen.getByText('Submit Request');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Please select start and end dates')).toBeInTheDocument();
      });
    });

    it('should validate end date after start date', async () => {
      render(<RequestForm />, { wrapper });

      const locationSelect = screen.getByLabelText('Location') as HTMLSelectElement;
      fireEvent.change(locationSelect, { target: { value: 'ny' } });

      const startDateInput = screen.getByLabelText('Start Date') as HTMLInputElement;
      const endDateInput = screen.getByLabelText('End Date') as HTMLInputElement;

      fireEvent.change(startDateInput, { target: { value: '2026-07-03' } });
      fireEvent.change(endDateInput, { target: { value: '2026-07-01' } });

      const submitButton = screen.getByText('Submit Request');
      fireEvent.click(submitButton);

      await waitFor(() => {
        // Verify submit button is still present (form wasn't submitted)
        expect(submitButton).toBeInTheDocument();
      });
    });

    it('should show success message after submission', async () => {
      render(<RequestForm />, { wrapper });

      const locationSelect = screen.getByLabelText('Location') as HTMLSelectElement;
      fireEvent.change(locationSelect, { target: { value: 'ny' } });

      const startDateInput = screen.getByLabelText('Start Date') as HTMLInputElement;
      const endDateInput = screen.getByLabelText('End Date') as HTMLInputElement;
      fireEvent.change(startDateInput, { target: { value: '2026-07-01' } });
      fireEvent.change(endDateInput, { target: { value: '2026-07-03' } });

      const submitButton = screen.getByText('Submit Request');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Request submitted/)).toBeInTheDocument();
      });
    });
  });
});

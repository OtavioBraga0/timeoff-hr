import type { Meta, StoryObj } from '@storybook/react';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import React from 'react';
import { ApprovalQueue } from '@/features/manager/components/ApprovalQueue';
import { RequestStatus } from '@/types';
import type { TimeOffRequest } from '@/types';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const meta: Meta<typeof ApprovalQueue> = {
  title: 'Manager/ApprovalQueue',
  component: ApprovalQueue,
  decorators: [(Story) => <div className="p-4 bg-gray-50">{wrapper({ children: <Story /> })}</div>],
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

const baseRequest: TimeOffRequest = {
  id: 'req-1',
  employeeId: 'emp-1',
  locationId: 'ny',
  requestedDays: 2,
  status: RequestStatus.PENDING,
  createdAt: new Date(Date.now() - 3600000).toISOString(),
};

export const Empty: Story = {
  args: {
    requests: [],
  },
};

export const SingleRequest: Story = {
  args: {
    requests: [baseRequest],
  },
};

export const MultipleRequests: Story = {
  args: {
    requests: [
      baseRequest,
      {
        ...baseRequest,
        id: 'req-2',
        employeeId: 'emp-2',
        requestedDays: 5,
      },
      {
        ...baseRequest,
        id: 'req-3',
        employeeId: 'emp-3',
        locationId: 'sf',
        requestedDays: 1,
      },
    ],
  },
};

export const HighDemandDays: Story = {
  args: {
    requests: [
      {
        ...baseRequest,
        id: 'req-1',
        requestedDays: 10,
      },
      {
        ...baseRequest,
        id: 'req-2',
        employeeId: 'emp-2',
        requestedDays: 15,
      },
    ],
  },
};

export const LongQueue: Story = {
  args: {
    requests: Array.from({ length: 10 }, (_, i) => ({
      ...baseRequest,
      id: `req-${i}`,
      employeeId: `emp-${i}`,
      requestedDays: Math.floor(Math.random() * 10) + 1,
    })),
  },
};

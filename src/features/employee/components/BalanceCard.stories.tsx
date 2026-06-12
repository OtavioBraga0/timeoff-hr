import type { Meta, StoryObj } from '@storybook/react';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import React from 'react';
import { BalanceCard } from '@/features/employee/components/BalanceCard';
import type { Balance } from '@/types';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const meta: Meta<typeof BalanceCard> = {
  title: 'Employee/BalanceCard',
  component: BalanceCard,
  decorators: [(Story) => <div className="p-4 bg-gray-50">{wrapper({ children: <Story /> })}</div>],
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

const baseBalance: Balance = {
  employeeId: 'emp-1',
  employeeName: 'John Doe',
  locationId: 'ny',
  locationName: 'New York',
  availableDays: 10,
  version: 1,
  lastSyncedAt: new Date().toISOString(),
};

export const Fresh: Story = {
  args: {
    balance: baseBalance,
  },
  render: (args) => <BalanceCard {...args} />,
};

export const Stale: Story = {
  args: {
    balance: {
      ...baseBalance,
      lastSyncedAt: new Date(Date.now() - 60000).toISOString(), // 1 minute ago
    },
  },
  render: (args) => <BalanceCard {...args} />,
};

export const Updated: Story = {
  args: {
    balance: {
      ...baseBalance,
      availableDays: 8, // Changed from 10
      version: 2,
    },
  },
  render: (args) => <BalanceCard {...args} />,
};

export const Reconciling: Story = {
  args: {
    balance: baseBalance,
  },
  render: (args) => <BalanceCard {...args} />,
  decorators: [
    (Story) => {
      React.useEffect(() => {
        // Simulate reconciliation state
        const status = document.querySelector("[class*='reconciling']");
        if (status) {
          status.textContent = 'Reconciling';
        }
      }, []);
      return <Story />;
    },
  ],
};

export const LowBalance: Story = {
  args: {
    balance: {
      ...baseBalance,
      availableDays: 2,
    },
  },
  render: (args) => <BalanceCard {...args} />,
};

export const NoBalance: Story = {
  args: {
    balance: {
      ...baseBalance,
      availableDays: 0,
    },
  },
  render: (args) => <BalanceCard {...args} />,
};

export const MultipleLocations: Story = {
  args: {
    balance: baseBalance,
  },
  render: () => (
    <div className="space-y-3">
      <BalanceCard
        balance={{
          ...baseBalance,
          locationId: 'ny',
          locationName: 'New York',
          availableDays: 10,
        }}
      />
      <BalanceCard
        balance={{
          ...baseBalance,
          locationId: 'sf',
          locationName: 'San Francisco',
          availableDays: 5,
        }}
      />
      <BalanceCard
        balance={{
          ...baseBalance,
          locationId: 'ch',
          locationName: 'Chicago',
          availableDays: 12,
        }}
      />
    </div>
  ),
};

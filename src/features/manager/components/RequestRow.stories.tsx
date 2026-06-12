import type { Meta, StoryObj } from '@storybook/react';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import React from 'react';
import { RequestRow } from '@/features/manager/components/RequestRow';
import { RequestStatus } from '@/types';
import type { TimeOffRequest } from '@/types';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const meta: Meta<typeof RequestRow> = {
  title: 'Manager/RequestRow',
  component: RequestRow,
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

export const Fresh: Story = {
  args: {
    request: baseRequest,
  },
};

export const Pending: Story = {
  args: {
    request: {
      ...baseRequest,
      createdAt: new Date(Date.now() - 60000).toISOString(), // 1 minute ago
    },
  },
};

export const WithDetails: Story = {
  args: {
    request: baseRequest,
  },
  decorators: [
    (Story) => {
      React.useEffect(() => {
        // Click details button to show balance info
        const detailsButton = document.querySelector("button:contains('Details')");
        if (detailsButton) {
          (detailsButton as HTMLButtonElement).click();
        }
      }, []);
      return <Story />;
    },
  ],
};

export const InsufficientBalance: Story = {
  args: {
    request: {
      ...baseRequest,
      requestedDays: 15, // Requesting more than available
    },
  },
  decorators: [
    (Story) => {
      React.useEffect(() => {
        // Click details to show insufficient balance warning
        const buttons = document.querySelectorAll('button');
        const detailsButton = Array.from(buttons).find((b) => b.textContent === 'Details');
        if (detailsButton) {
          (detailsButton as HTMLButtonElement).click();
        }
      }, []);
      return <Story />;
    },
  ],
};

export const Processing: Story = {
  args: {
    request: baseRequest,
  },
  decorators: [
    (Story) => {
      React.useEffect(() => {
        // Simulate processing state
        const buttons = document.querySelectorAll('button');
        buttons.forEach((btn) => {
          if (btn.textContent?.includes('Approve') || btn.textContent?.includes('Deny')) {
            btn.disabled = true;
            if (btn.textContent?.includes('Approve')) {
              btn.textContent = '...';
            }
          }
        });
      }, []);
      return <Story />;
    },
  ],
};

export const Error: Story = {
  args: {
    request: baseRequest,
  },
  decorators: [
    (Story) => {
      React.useEffect(() => {
        // Simulate error state
        const errorDiv = document.createElement('div');
        errorDiv.className =
          'mb-3 p-2 bg-red-50 border border-red-200 rounded text-red-800 text-sm';
        errorDiv.textContent = 'Approval failed: Balance conflict detected';
        const card = document.querySelector("[class*='border-gray']");
        if (card?.parentNode) {
          card.parentNode.insertBefore(errorDiv, card);
        }
      }, []);
      return <Story />;
    },
  ],
};

export const OldRequest: Story = {
  args: {
    request: {
      ...baseRequest,
      createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    },
  },
};

export const HighDays: Story = {
  args: {
    request: {
      ...baseRequest,
      requestedDays: 30,
    },
  },
};

export const LowDays: Story = {
  args: {
    request: {
      ...baseRequest,
      requestedDays: 1,
    },
  },
};

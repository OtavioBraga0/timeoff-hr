import type { Meta, StoryObj } from '@storybook/react';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import React from 'react';
import { RequestForm } from '@/features/employee/components/RequestForm';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const meta: Meta<typeof RequestForm> = {
  title: 'Employee/RequestForm',
  component: RequestForm,
  decorators: [
    (Story) => <div className="p-4 bg-gray-50 max-w-md">{wrapper({ children: <Story /> })}</div>,
  ],
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  render: () => <RequestForm />,
};

export const Loading: Story = {
  render: () => <RequestForm />,
  decorators: [
    (Story) => {
      React.useEffect(() => {
        // Simulate loading state
        const button = document.querySelector("button[type='submit']");
        if (button) {
          (button as HTMLButtonElement).disabled = true;
          button.textContent = 'Submitting...';
        }
      }, []);
      return <Story />;
    },
  ],
};

export const ValidationError: Story = {
  render: () => <RequestForm />,
  decorators: [
    (Story) => {
      React.useEffect(() => {
        // Simulate validation error
        const errorDiv = document.createElement('div');
        errorDiv.className =
          'mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm';
        errorDiv.textContent = 'Please select a location';
        const form = document.querySelector('form');
        if (form && form.parentNode) {
          form.parentNode.insertBefore(errorDiv, form);
        }
      }, []);
      return <Story />;
    },
  ],
};

export const SubmissionSuccess: Story = {
  render: () => <RequestForm />,
  decorators: [
    (Story) => {
      React.useEffect(() => {
        // Simulate success message
        const successDiv = document.createElement('div');
        successDiv.className =
          'mb-4 p-3 bg-green-50 border border-green-200 rounded text-green-800 text-sm';
        successDiv.innerHTML = '✓ Request submitted! Awaiting confirmation...';
        const form = document.querySelector('form');
        if (form && form.parentNode) {
          form.parentNode.insertBefore(successDiv, form);
        }
      }, []);
      return <Story />;
    },
  ],
};

export const SubmissionError: Story = {
  render: () => <RequestForm />,
  decorators: [
    (Story) => {
      React.useEffect(() => {
        // Simulate error message
        const errorDiv = document.createElement('div');
        errorDiv.className =
          'mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm';
        errorDiv.textContent = 'Insufficient balance for this request';
        const form = document.querySelector('form');
        if (form && form.parentNode) {
          form.parentNode.insertBefore(errorDiv, form);
        }
      }, []);
      return <Story />;
    },
  ],
};

export const Filled: Story = {
  render: () => <RequestForm />,
  decorators: [
    (Story) => {
      React.useEffect(() => {
        // Fill form with values
        const select = document.querySelector('select') as HTMLSelectElement;
        const input = document.querySelector('input[type="number"]') as HTMLInputElement;
        if (select) select.value = 'ny';
        if (input) input.value = '2';
      }, []);
      return <Story />;
    },
  ],
};

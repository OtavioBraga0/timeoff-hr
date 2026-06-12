import type { Meta, StoryObj } from '@storybook/react';
import { Sidebar } from './Sidebar';

const meta = {
  title: 'Components/Sidebar',
  component: Sidebar,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OnEmployeePage: Story = {
  decorators: [
    (Story) => {
      jest.spyOn(require('next/navigation'), 'usePathname').mockReturnValue('/employee');
      return <Story />;
    },
  ],
};

export const OnManagerPage: Story = {
  decorators: [
    (Story) => {
      jest.spyOn(require('next/navigation'), 'usePathname').mockReturnValue('/manager');
      return <Story />;
    },
  ],
};

export const Closed: Story = {};

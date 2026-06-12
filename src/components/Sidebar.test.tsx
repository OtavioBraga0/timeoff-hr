import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar } from './Sidebar';
import * as navigationModule from 'next/navigation';
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('next/navigation');

describe('Sidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders sidebar with logo', () => {
    vi.spyOn(navigationModule, 'usePathname').mockReturnValue('/');
    render(<Sidebar />);
    expect(screen.getByTestId('sidebar-logo')).toBeInTheDocument();
    expect(screen.getByText('ExampleHR')).toBeInTheDocument();
  });

  it('renders navigation menu', () => {
    vi.spyOn(navigationModule, 'usePathname').mockReturnValue('/');
    render(<Sidebar />);
    expect(screen.getByTestId('sidebar-nav')).toBeInTheDocument();
    expect(screen.getByTestId('sidebar-employee')).toBeInTheDocument();
    expect(screen.getByTestId('sidebar-manager')).toBeInTheDocument();
  });

  it('highlights Employee link when on /employee page', () => {
    vi.spyOn(navigationModule, 'usePathname').mockReturnValue('/employee');
    render(<Sidebar />);
    const employeeLink = screen.getByTestId('sidebar-employee');
    expect(employeeLink).toHaveClass('bg-white');
    expect(employeeLink).toHaveClass('text-blue-700');
  });

  it('highlights Manager link when on /manager page', () => {
    vi.spyOn(navigationModule, 'usePathname').mockReturnValue('/manager');
    render(<Sidebar />);
    const managerLink = screen.getByTestId('sidebar-manager');
    expect(managerLink).toHaveClass('bg-white');
    expect(managerLink).toHaveClass('text-blue-700');
  });

  it('has proper navigation links', () => {
    vi.spyOn(navigationModule, 'usePathname').mockReturnValue('/');
    render(<Sidebar />);
    const employeeLink = screen.getByTestId('sidebar-employee') as HTMLAnchorElement;
    const managerLink = screen.getByTestId('sidebar-manager') as HTMLAnchorElement;

    expect(employeeLink.href).toContain('/employee');
    expect(managerLink.href).toContain('/manager');
  });

  it('renders mobile toggle button', () => {
    vi.spyOn(navigationModule, 'usePathname').mockReturnValue('/');
    render(<Sidebar />);
    expect(screen.getByTestId('sidebar-toggle')).toBeInTheDocument();
  });

  it('toggles sidebar on mobile button click', () => {
    vi.spyOn(navigationModule, 'usePathname').mockReturnValue('/');
    render(<Sidebar />);
    const toggle = screen.getByTestId('sidebar-toggle');
    const sidebar = screen.getByTestId('sidebar');

    // Initially open
    expect(sidebar).toHaveClass('translate-x-0');

    // Click to close
    fireEvent.click(toggle);
    expect(sidebar).toHaveClass('-translate-x-full');

    // Click to open
    fireEvent.click(toggle);
    expect(sidebar).toHaveClass('translate-x-0');
  });

  it('renders sidebar overlay when open on mobile', () => {
    vi.spyOn(navigationModule, 'usePathname').mockReturnValue('/');
    render(<Sidebar />);
    expect(screen.getByTestId('sidebar-overlay')).toBeInTheDocument();
  });

  it('closes sidebar when overlay is clicked', () => {
    vi.spyOn(navigationModule, 'usePathname').mockReturnValue('/');
    render(<Sidebar />);
    const overlay = screen.getByTestId('sidebar-overlay');
    const sidebar = screen.getByTestId('sidebar');

    fireEvent.click(overlay);
    expect(sidebar).toHaveClass('-translate-x-full');
  });
});

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

export function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(true);

  const isEmployeePage = pathname === '/employee';
  const isManagerPage = pathname === '/manager';

  const menuItems = [
    {
      label: 'Employee Dashboard',
      href: '/employee',
      icon: '👨‍💼',
      isActive: isEmployeePage,
      testId: 'sidebar-employee',
    },
    {
      label: 'Manager Dashboard',
      href: '/manager',
      icon: '👔',
      isActive: isManagerPage,
      testId: 'sidebar-manager',
    },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        data-testid="sidebar-toggle"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d={isOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
          />
        </svg>
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-gradient-to-b from-blue-700 to-blue-800 text-white shadow-2xl transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } z-40`}
        data-testid="sidebar"
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-blue-600">
          <Link
            href="/"
            className="flex items-center gap-2 text-2xl font-bold hover:text-blue-100 transition-colors"
            data-testid="sidebar-logo"
          >
            <span className="text-3xl">⏰</span>
            <span>ExampleHR</span>
          </Link>
          <p className="text-sm text-blue-200 mt-2">Time-Off Management</p>
        </div>

        {/* Navigation Menu */}
        <nav className="p-6" data-testid="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all ${
                item.isActive
                  ? 'bg-white text-blue-700 font-semibold shadow-lg'
                  : 'text-blue-100 hover:bg-blue-600 hover:text-white'
              }`}
              data-testid={item.testId}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Footer Info */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-blue-600 bg-blue-900 bg-opacity-50">
          <p className="text-xs text-blue-200 text-center">
            © 2026 ExampleHR
            <br />
            Time-Off Platform
          </p>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-30"
          onClick={() => setIsOpen(false)}
          data-testid="sidebar-overlay"
        />
      )}
    </>
  );
}

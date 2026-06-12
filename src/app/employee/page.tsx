import React from 'react';
import { EmployeePage } from '@/features/employee/components/EmployeePage';

/**
 * Employee Route Page
 * Follows Next.js App Router convention
 * Route: /employee
 */
export default function Page(): React.ReactElement {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold text-gray-900">ExampleHR Time-Off</h1>
        </div>
      </header>
      <EmployeePage />
    </div>
  );
}

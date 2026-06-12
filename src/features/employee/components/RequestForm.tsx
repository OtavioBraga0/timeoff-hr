'use client';

import React, { useState } from 'react';
import { useBalances } from '@/features/balances/hooks/useBalances';
import { useSubmitRequest } from '@/features/requests/hooks/useSubmitRequest';
import { validateSubmitRequest } from '@/types';
import type { SubmitRequestPayload } from '@/types';

/**
 * RequestForm - Form for submitting time-off requests
 * Validates input and handles submission with optimistic updates
 */
export function RequestForm(): React.ReactElement {
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');
  const [submitted, setSubmitted] = useState(false);

  const { data: balances } = useBalances();
  const submitRequest = useSubmitRequest();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError('');

    if (!selectedLocation) {
      setValidationError('Please select a location');
      return;
    }

    if (!startDate || !endDate) {
      setValidationError('Please select start and end dates');
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      setValidationError('End date must be after start date');
      return;
    }

    // Calculate days between dates
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    if (days <= 0) {
      setValidationError('Request must be at least 1 day');
      return;
    }

    // Get employee ID (from context, mock data, or auth)
    // For now, use first balance's employee ID
    const employeeId = balances?.[0]?.employeeId || 'emp-1';

    const payload: SubmitRequestPayload = {
      employeeId,
      locationId: selectedLocation,
      requestedDays: days,
    };

    // Validate with Zod schema
    const validation = validateSubmitRequest(payload);
    if (!validation.success) {
      const errorMessages = Object.values(validation.errors).join(', ');
      setValidationError(errorMessages);
      return;
    }

    // Submit
    try {
      await submitRequest.mutateAsync(payload);
      setSubmitted(true);
      setSelectedLocation('');
      setStartDate('');
      setEndDate('');

      // Reset success message after 3 seconds
      setTimeout(() => setSubmitted(false), 3000);
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Submission failed');
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Request Time Off</h2>

      {submitted && (
        <div
          data-testid="success"
          className="mb-4 p-3 bg-green-50 border border-green-200 rounded text-green-800 text-sm"
        >
          ✓ Request submitted! Awaiting confirmation...
        </div>
      )}

      {validationError && (
        <div
          data-testid="error"
          className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm"
        >
          {validationError}
        </div>
      )}

      {(submitRequest.error as Error | null) && (
        <div
          data-testid="error"
          className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm"
        >
          {(submitRequest.error as Error).message || 'Request failed'}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" role="form">
        {/* Location Select */}
        <div>
          <label htmlFor="location-select" className="block text-sm font-medium text-gray-700 mb-1">
            Location
          </label>
          <select
            id="location-select"
            data-testid="location-select"
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            disabled={submitRequest.isPending}
            className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
          >
            <option value="">Select a location...</option>
            {balances?.map((balance) => (
              <option key={balance.locationId} value={balance.locationId}>
                {balance.locationName} ({balance.availableDays} days)
              </option>
            ))}
          </select>
        </div>

        {/* Start Date Input */}
        <div>
          <label
            htmlFor="start-date-input"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Start Date
          </label>
          <input
            id="start-date-input"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            disabled={submitRequest.isPending}
            className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
          />
        </div>

        {/* End Date Input */}
        <div>
          <label htmlFor="end-date-input" className="block text-sm font-medium text-gray-700 mb-1">
            End Date
          </label>
          <input
            id="end-date-input"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            disabled={submitRequest.isPending}
            className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          data-testid="submit-button"
          disabled={submitRequest.isPending}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
        >
          {submitRequest.isPending ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>
    </div>
  );
}

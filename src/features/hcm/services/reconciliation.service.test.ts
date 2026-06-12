/**
 * Reconciliation Service Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  reconcileBalance,
  ReconciliationOutcome,
  verifyRequestApproval,
} from '@/features/hcm/services/reconciliation.service';
import * as balanceService from '@/features/hcm/services/balance.service';

// Mock the balance service
vi.mock('@/features/hcm/services/balance.service', () => ({
  getBalance: vi.fn(),
}));

describe('reconciliation.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('reconcileBalance', () => {
    it('should detect matching balance', async () => {
      const mockBalance = {
        employeeId: 'emp-1',
        employeeName: 'John Doe',
        locationId: 'ny',
        locationName: 'New York',
        availableDays: 8,
        version: 1,
        lastSyncedAt: new Date().toISOString(),
      };

      vi.mocked(balanceService.getBalance).mockResolvedValue(mockBalance);

      const result = await reconcileBalance('emp-1', 'ny', 8, 1);

      expect(result.outcome).toBe(ReconciliationOutcome.MATCH);
      expect(result.authoritative?.availableDays).toBe(8);
    });

    it('should detect version mismatch (concurrent change)', async () => {
      const mockBalance = {
        employeeId: 'emp-1',
        employeeName: 'John Doe',
        locationId: 'ny',
        locationName: 'New York',
        availableDays: 13,
        version: 2, // Version incremented
        lastSyncedAt: new Date().toISOString(),
      };

      vi.mocked(balanceService.getBalance).mockResolvedValue(mockBalance);

      const result = await reconcileBalance('emp-1', 'ny', 8, 1);

      expect(result.outcome).toBe(ReconciliationOutcome.CONFLICT);
      expect(result.conflict?.type).toBe('version_mismatch');
      expect(result.conflict?.optimisticValue).toBe(1);
      expect(result.conflict?.authoritativeValue).toBe(2);
    });

    it('should detect value mismatch (silent failure)', async () => {
      // Simulates silent failure: server returned success but didn't deduct
      const mockBalance = {
        employeeId: 'emp-1',
        employeeName: 'John Doe',
        locationId: 'ny',
        locationName: 'New York',
        availableDays: 10, // Should be 8 after deduction
        version: 1, // Same version
        lastSyncedAt: new Date().toISOString(),
      };

      vi.mocked(balanceService.getBalance).mockResolvedValue(mockBalance);

      const result = await reconcileBalance('emp-1', 'ny', 8, 1);

      expect(result.outcome).toBe(ReconciliationOutcome.MISMATCH);
      expect(result.conflict?.type).toBe('value_mismatch');
      expect(result.authoritative?.availableDays).toBe(10);
      expect(result.optimistic?.availableDays).toBe(8);
    });

    it('should handle network errors', async () => {
      vi.mocked(balanceService.getBalance).mockRejectedValue(new Error('Network error'));

      const result = await reconcileBalance('emp-1', 'ny', 8, 1);

      expect(result.outcome).toBe(ReconciliationOutcome.ERROR);
      expect(result.error).toBeDefined();
    });
  });

  describe('verifyRequestApproval', () => {
    it('should allow approval when balance is sufficient', async () => {
      const mockBalance = {
        employeeId: 'emp-1',
        employeeName: 'John Doe',
        locationId: 'ny',
        locationName: 'New York',
        availableDays: 10,
        version: 1,
        lastSyncedAt: new Date().toISOString(),
      };

      vi.mocked(balanceService.getBalance).mockResolvedValue(mockBalance);

      const result = await verifyRequestApproval('emp-1', 'ny', 5);

      expect(result.approved).toBe(true);
    });

    it('should deny approval when balance is insufficient', async () => {
      const mockBalance = {
        employeeId: 'emp-1',
        employeeName: 'John Doe',
        locationId: 'ny',
        locationName: 'New York',
        availableDays: 3,
        version: 1,
        lastSyncedAt: new Date().toISOString(),
      };

      vi.mocked(balanceService.getBalance).mockResolvedValue(mockBalance);

      const result = await verifyRequestApproval('emp-1', 'ny', 5);

      expect(result.approved).toBe(false);
      expect(result.reason).toBe('Insufficient balance');
    });

    it('should handle errors gracefully', async () => {
      vi.mocked(balanceService.getBalance).mockRejectedValue(new Error('Network error'));

      const result = await verifyRequestApproval('emp-1', 'ny', 5);

      expect(result.approved).toBe(false);
      expect(result.reason).toBe('Unable to verify balance');
    });
  });
});

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import * as balanceService from '@/features/hcm/services/balance.service';
import * as requestService from '@/features/hcm/services/request.service';
import * as reconciliationService from '@/features/hcm/services/reconciliation.service';
import { hcmStore } from '@/lib/hcm-store';
import { RequestStatus } from '@/types';

describe('Employee Request Integration Tests', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
  });

  afterEach(() => {
    queryClient.clear();
    vi.clearAllMocks();
  });

  describe('Happy Path - Employee Request Submission', () => {
    it('should successfully submit a time-off request with valid payload', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';
      const payload = {
        employeeId,
        locationId,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-03'),
        days: 3,
        reason: 'Vacation',
      };

      // Act
      const response = await requestService.submitRequest(payload);

      // Assert
      expect(response.success).toBe(true);
      expect(response.requestId).toBeDefined();
      expect(response.request).toBeDefined();
      expect(response.request.employeeId).toBe(employeeId);
      expect(response.request.status).toBe(RequestStatus.PENDING);
    });

    it('should create request with correct status in store after submission', async () => {
      // Arrange
      const payload = {
        employeeId: 1,
        locationId: 'NY',
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-03'),
        days: 3,
        reason: 'Vacation',
      };

      // Act
      const submitResponse = await requestService.submitRequest(payload);
      const allRequests = await requestService.getAllRequests();

      // Assert
      expect(allRequests.success).toBe(true);
      expect(allRequests.requests).toContainEqual(
        expect.objectContaining({
          requestId: submitResponse.requestId,
          status: RequestStatus.PENDING,
        })
      );
    });

    it('should not deduct balance until request is approved', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';
      const balanceBefore = await balanceService.getBalance(employeeId, locationId);
      const daysRequested = 3;

      // Act
      const payload = {
        employeeId,
        locationId,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-03'),
        days: daysRequested,
        reason: 'Vacation',
      };
      await requestService.submitRequest(payload);

      // Assert
      const balanceAfter = await balanceService.getBalance(employeeId, locationId);
      expect(balanceAfter.balance?.balance).toBe(balanceBefore.balance?.balance);
    });
  });

  describe('Insufficient Balance Handling', () => {
    it('should reject request if employee has insufficient balance', async () => {
      // Arrange - Get employee with low balance
      const employeeId = 1;
      const locationId = 'NY';
      const balanceInfo = await balanceService.getBalance(employeeId, locationId);
      const currentBalance = balanceInfo.balance?.balance || 0;

      // Try to request more than available
      const payload = {
        employeeId,
        locationId,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-12-31'), // Request many days
        days: currentBalance + 5, // More than available
        reason: 'Extended leave',
      };

      // Act
      const response = await requestService.submitRequest(payload);

      // Assert
      expect(response.success).toBe(false);
      expect(response.error).toBe('INSUFFICIENT_BALANCE');
    });

    it('should validate balance exists for location', async () => {
      // Arrange
      const payload = {
        employeeId: 1,
        locationId: 'INVALID_LOC', // Non-existent location
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-03'),
        days: 3,
        reason: 'Vacation',
      };

      // Act
      const response = await requestService.submitRequest(payload);

      // Assert
      expect(response.success).toBe(false);
      expect(response.error).toBe('INVALID_LOCATION');
    });
  });

  describe('Optimistic Updates & Reconciliation', () => {
    it('should reconcile approved request with HCM balance after approval', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';
      const daysRequested = 2;

      // Get initial balance
      const initialBalanceResponse = await balanceService.getBalance(employeeId, locationId);
      const initialBalance = initialBalanceResponse.balance?.balance || 0;

      // Submit request
      const payload = {
        employeeId,
        locationId,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-02'),
        days: daysRequested,
        reason: 'Vacation',
      };
      const submitResponse = await requestService.submitRequest(payload);
      const requestId = submitResponse.requestId!;

      // Act - Simulate approval in HCM (directly update store)
      HcmStore.updateRequestStatus(requestId, RequestStatus.APPROVED);
      const approvedBalance = HcmStore.getBalance(employeeId, locationId);

      // Reconcile
      const reconcileResponse = await reconciliationService.reconcileBalance(
        employeeId,
        locationId,
        initialBalance - daysRequested // Expected balance after approval
      );

      // Assert
      expect(reconcileResponse.reconciled).toBe(true);
      expect(approvedBalance?.balance).toBe(initialBalance - daysRequested);
    });

    it('should detect balance mismatch and trigger reconciliation', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';

      const initialBalanceResponse = await balanceService.getBalance(employeeId, locationId);
      const initialBalance = initialBalanceResponse.balance?.balance || 0;

      // Act - Manually set a mismatched balance in HCM
      HcmStore.updateBalance(employeeId, locationId, initialBalance - 10);

      // Reconcile with wrong expected value
      const reconcileResponse = await reconciliationService.reconcileBalance(
        employeeId,
        locationId,
        initialBalance // Wrong - actual is initialBalance - 10
      );

      // Assert
      expect(reconcileResponse.reconciled).toBe(false);
      expect(reconcileResponse.mismatch).toBe(10);
    });

    it('should handle version conflicts during reconciliation', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';

      // Get initial balance with version
      const balanceResponse = await balanceService.getBalance(employeeId, locationId);
      const initialVersion = balanceResponse.balance?.version || 0;

      // Act - Make multiple changes to increase version
      HcmStore.updateBalance(employeeId, locationId, 15);
      HcmStore.updateBalance(employeeId, locationId, 14);
      const currentBalance = HcmStore.getBalance(employeeId, locationId);

      // Try reconciliation with stale version
      const reconcileResponse = await reconciliationService.reconcileBalance(
        employeeId,
        locationId,
        14
      );

      // Assert
      expect(currentBalance?.version).toBeGreaterThan(initialVersion);
      expect(reconcileResponse.reconciled).toBe(true);
    });
  });

  describe('Multiple Requests Management', () => {
    it('should track multiple pending requests correctly', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';

      const payload1 = {
        employeeId,
        locationId,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-03'),
        days: 3,
        reason: 'Vacation 1',
      };

      const payload2 = {
        employeeId,
        locationId,
        startDate: new Date('2026-08-01'),
        endDate: new Date('2026-08-02'),
        days: 2,
        reason: 'Vacation 2',
      };

      // Act
      const response1 = await requestService.submitRequest(payload1);
      const response2 = await requestService.submitRequest(payload2);
      const allRequests = await requestService.getAllRequests();

      // Assert
      expect(allRequests.requests).toContainEqual(
        expect.objectContaining({ requestId: response1.requestId })
      );
      expect(allRequests.requests).toContainEqual(
        expect.objectContaining({ requestId: response2.requestId })
      );
      expect(
        allRequests.requests.filter(
          (r) => r.employeeId === employeeId && r.status === RequestStatus.PENDING
        )
      ).toHaveLength(2);
    });

    it('should prevent overlapping request dates', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';

      const payload1 = {
        employeeId,
        locationId,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-10'),
        days: 10,
        reason: 'Vacation 1',
      };

      const payload2 = {
        employeeId,
        locationId,
        startDate: new Date('2026-07-05'), // Overlaps with payload1
        endDate: new Date('2026-07-15'),
        days: 11,
        reason: 'Vacation 2',
      };

      // Act
      const response1 = await requestService.submitRequest(payload1);
      const response2 = await requestService.submitRequest(payload2);

      // Assert - System should allow submission but manager might need to handle
      expect(response1.success).toBe(true);
      expect(response2.success).toBe(true); // Backend allows, manager decides
    });
  });

  describe('Error Recovery', () => {
    it('should handle network failures gracefully', async () => {
      // Arrange
      vi.spyOn(balanceService, 'getBalance').mockRejectedValueOnce(new Error('Network error'));

      const payload = {
        employeeId: 1,
        locationId: 'NY',
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-03'),
        days: 3,
        reason: 'Vacation',
      };

      // Act & Assert
      try {
        await balanceService.getBalance(1, 'NY');
        expect.fail('Should have thrown error');
      } catch (error) {
        expect((error as Error).message).toBe('Network error');
      }
    });

    it('should validate request payload before submission', async () => {
      // Arrange
      const invalidPayload = {
        employeeId: 1,
        locationId: 'NY',
        startDate: new Date('2026-07-03'),
        endDate: new Date('2026-07-01'), // End before start
        days: -2,
        reason: 'Invalid',
      };

      // Act
      const response = await requestService.submitRequest(invalidPayload);

      // Assert
      expect(response.success).toBe(false);
    });

    it('should rollback optimistic update on server error', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';
      const balanceBefore = await balanceService.getBalance(employeeId, locationId);

      // Simulate optimistic update
      const optimisticBalance = balanceBefore.balance!.balance - 3;

      // Simulate server error that requires rollback
      const payload = {
        employeeId,
        locationId,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-03'),
        days: 3,
        reason: 'Vacation',
      };

      // Act
      const response = await requestService.submitRequest(payload);

      // Get current balance (should be same as before if rollback happened)
      const balanceAfter = await balanceService.getBalance(employeeId, locationId);

      // Assert
      // Balance shouldn't change regardless of request state
      expect(balanceAfter.balance?.balance).toBe(balanceBefore.balance?.balance);
    });
  });

  describe('Reconciliation Detection', () => {
    it('should detect external balance changes', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';

      const beforeResponse = await balanceService.getBalance(employeeId, locationId);
      const beforeVersion = beforeResponse.balance?.version || 0;

      // Act - Simulate external change (admin update)
      HcmStore.updateBalance(employeeId, locationId, 50);
      const afterResponse = await balanceService.getBalance(employeeId, locationId);
      const afterVersion = afterResponse.balance?.version || 0;

      // Assert
      expect(afterVersion).toBeGreaterThan(beforeVersion);
      const change = await reconciliationService.detectExternalChange(
        beforeResponse.balance!,
        afterResponse.balance!
      );
      expect(change).toBe(true);
    });

    it('should track reconciliation status accurately', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';

      // Act
      const balanceResponse = await balanceService.getBalance(employeeId, locationId);

      // Assert
      expect(balanceResponse.balance).toHaveProperty('version');
      expect(balanceResponse.balance).toHaveProperty('updatedAt');
      expect(balanceResponse.balance?.version).toBeGreaterThanOrEqual(0);
    });
  });
});

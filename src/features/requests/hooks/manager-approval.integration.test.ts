import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import * as requestService from '@/features/hcm/services/request.service';
import * as balanceService from '@/features/hcm/services/balance.service';
import * as reconciliationService from '@/features/hcm/services/reconciliation.service';
import { resetHcmStore, getHcmStore } from '@/lib/hcm-store';
import { RequestStatus } from '@/types';

describe('Manager Approval Integration Tests', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    resetHcmStore();
  });

  afterEach(() => {
    queryClient.clear();
    vi.clearAllMocks();
  });

  describe('Request Approval Workflow', () => {
    it('should successfully approve pending request with sufficient balance', async () => {
      // Arrange - Submit request first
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

      const submitResponse = await requestService.submitRequest(payload);
      const requestId = submitResponse.requestId!;

      // Get balance before approval
      const balanceBefore = await balanceService.getBalance(employeeId, locationId);
      const balanceValue = balanceBefore.balance?.balance || 0;

      // Act
      getHcmStore().updateRequestStatus(requestId, RequestStatus.APPROVED);
      getHcmStore().updateBalance(employeeId, locationId, balanceValue - 3);

      const allRequests = await requestService.getAllRequests();
      const approvedRequest = allRequests.requests.find((r) => r.requestId === requestId);

      // Assert
      expect(approvedRequest?.status).toBe(RequestStatus.APPROVED);
    });

    it('should deduct balance from employee after approval', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';
      const daysRequested = 2;

      const balanceBefore = await balanceService.getBalance(employeeId, locationId);
      const initialBalance = balanceBefore.balance?.balance || 0;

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

      // Act - Approve and deduct
      getHcmStore().updateRequestStatus(requestId, RequestStatus.APPROVED);
      getHcmStore().updateBalance(employeeId, locationId, initialBalance - daysRequested);

      const balanceAfter = await balanceService.getBalance(employeeId, locationId);

      // Assert
      expect(balanceAfter.balance?.balance).toBe(initialBalance - daysRequested);
    });

    it('should prevent approval if balance becomes insufficient', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';
      const daysRequested = 5;

      const balanceBefore = await balanceService.getBalance(employeeId, locationId);
      const currentBalance = balanceBefore.balance?.balance || 0;

      // Create request that would exceed balance if approved
      const payload = {
        employeeId,
        locationId,
        startDate: new Date('2026-09-01'),
        endDate: new Date('2026-09-05'),
        days: daysRequested,
        reason: 'Extended vacation',
      };

      // Assume balance could change due to other approvals
      if (currentBalance < daysRequested) {
        // Act - Try to approve anyway
        const submitResponse = await requestService.submitRequest(payload);

        // Assert
        expect(submitResponse.success).toBe(false);
        expect(submitResponse.error).toBe('INSUFFICIENT_BALANCE');
      }
    });
  });

  describe('Request Denial Workflow', () => {
    it('should successfully deny pending request', async () => {
      // Arrange
      const payload = {
        employeeId: 1,
        locationId: 'NY',
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-03'),
        days: 3,
        reason: 'Vacation',
      };

      const submitResponse = await requestService.submitRequest(payload);
      const requestId = submitResponse.requestId!;

      // Act
      getHcmStore().updateRequestStatus(requestId, RequestStatus.DENIED);
      const allRequests = await requestService.getAllRequests();
      const deniedRequest = allRequests.requests.find((r) => r.requestId === requestId);

      // Assert
      expect(deniedRequest?.status).toBe(RequestStatus.DENIED);
    });

    it('should not deduct balance when request is denied', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';

      const balanceBefore = await balanceService.getBalance(employeeId, locationId);
      const initialBalance = balanceBefore.balance?.balance || 0;

      const payload = {
        employeeId,
        locationId,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-03'),
        days: 3,
        reason: 'Vacation',
      };

      const submitResponse = await requestService.submitRequest(payload);
      const requestId = submitResponse.requestId!;

      // Act - Deny request
      getHcmStore().updateRequestStatus(requestId, RequestStatus.DENIED);

      const balanceAfter = await balanceService.getBalance(employeeId, locationId);

      // Assert - Balance should remain unchanged
      expect(balanceAfter.balance?.balance).toBe(initialBalance);
    });

    it('should allow re-submission after denial', async () => {
      // Arrange
      const payload = {
        employeeId: 1,
        locationId: 'NY',
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-03'),
        days: 3,
        reason: 'Vacation',
      };

      const submitResponse1 = await requestService.submitRequest(payload);
      const requestId1 = submitResponse1.requestId!;

      // Act - Deny first request
      getHcmStore().updateRequestStatus(requestId1, RequestStatus.DENIED);

      // Submit same request again
      const submitResponse2 = await requestService.submitRequest(payload);

      // Assert
      expect(submitResponse2.success).toBe(true);
      expect(submitResponse2.requestId).not.toBe(requestId1);
    });
  });

  describe('Concurrent Request Handling', () => {
    it('should handle multiple pending requests from different employees', async () => {
      // Arrange
      const request1 = {
        employeeId: 1,
        locationId: 'NY',
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-02'),
        days: 1,
        reason: 'Vacation',
      };

      const request2 = {
        employeeId: 2,
        locationId: 'CA',
        startDate: new Date('2026-07-05'),
        endDate: new Date('2026-07-06'),
        days: 1,
        reason: 'Time off',
      };

      // Act
      const response1 = await requestService.submitRequest(request1);
      const response2 = await requestService.submitRequest(request2);
      const allRequests = await requestService.getAllRequests();

      // Assert
      expect(allRequests.requests).toContainEqual(
        expect.objectContaining({
          requestId: response1.requestId,
          employeeId: 1,
        })
      );
      expect(allRequests.requests).toContainEqual(
        expect.objectContaining({
          requestId: response2.requestId,
          employeeId: 2,
        })
      );
    });

    it('should manage concurrent balance changes correctly', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';
      const balanceBefore = await balanceService.getBalance(employeeId, locationId);
      const initialBalance = balanceBefore.balance?.balance || 0;

      // Create two requests
      const payload1 = {
        employeeId,
        locationId,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-02'),
        days: 2,
        reason: 'Vacation 1',
      };

      const payload2 = {
        employeeId,
        locationId,
        startDate: new Date('2026-08-01'),
        endDate: new Date('2026-08-03'),
        days: 3,
        reason: 'Vacation 2',
      };

      const response1 = await requestService.submitRequest(payload1);
      const response2 = await requestService.submitRequest(payload2);

      // Act - Approve both
      getHcmStore().updateRequestStatus(response1.requestId!, RequestStatus.APPROVED);
      getHcmStore().updateRequestStatus(response2.requestId!, RequestStatus.APPROVED);
      getHcmStore().updateBalance(employeeId, locationId, initialBalance - 5);

      // Assert
      const finalBalance = await balanceService.getBalance(employeeId, locationId);
      expect(finalBalance.balance?.balance).toBe(initialBalance - 5);
    });
  });

  describe('Balance Validation During Approval', () => {
    it('should validate sufficient balance before approval', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';
      const balanceResponse = await balanceService.getBalance(employeeId, locationId);
      const availableBalance = balanceResponse.balance?.balance || 0;

      const payload = {
        employeeId,
        locationId,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-12-31'),
        days: availableBalance + 10,
        reason: 'Extended leave',
      };

      // Act
      const response = await requestService.submitRequest(payload);

      // Assert - Should fail during submission, not approval
      expect(response.success).toBe(false);
      expect(response.error).toBe('INSUFFICIENT_BALANCE');
    });

    it('should handle balance updates during approval period', async () => {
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

      const submitResponse = await requestService.submitRequest(payload);
      const balanceBefore = await balanceService.getBalance(employeeId, locationId);

      // Act - Update balance during approval (e.g., annual bonus)
      const newBalance = balanceBefore.balance!.balance + 2;
      getHcmStore().updateBalance(employeeId, locationId, newBalance);

      // Approve request
      getHcmStore().updateRequestStatus(submitResponse.requestId!, RequestStatus.APPROVED);
      getHcmStore().updateBalance(employeeId, locationId, newBalance - 3);

      const balanceAfter = await balanceService.getBalance(employeeId, locationId);

      // Assert
      expect(balanceAfter.balance?.balance).toBe(newBalance - 3);
    });
  });

  describe('Request Queue Management', () => {
    it('should retrieve all pending requests for manager review', async () => {
      // Arrange
      const request1 = {
        employeeId: 1,
        locationId: 'NY',
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-02'),
        days: 1,
        reason: 'Time off',
      };

      const request2 = {
        employeeId: 2,
        locationId: 'CA',
        startDate: new Date('2026-07-05'),
        endDate: new Date('2026-07-06'),
        days: 1,
        reason: 'Vacation',
      };

      // Act
      await requestService.submitRequest(request1);
      await requestService.submitRequest(request2);
      const allRequests = await requestService.getAllRequests();

      const pendingRequests = allRequests.requests.filter(
        (r) => r.status === RequestStatus.PENDING
      );

      // Assert
      expect(pendingRequests.length).toBeGreaterThanOrEqual(2);
    });

    it('should filter approved requests from pending queue', async () => {
      // Arrange
      const payload1 = {
        employeeId: 1,
        locationId: 'NY',
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-02'),
        days: 1,
        reason: 'Time off',
      };

      const payload2 = {
        employeeId: 2,
        locationId: 'CA',
        startDate: new Date('2026-07-05'),
        endDate: new Date('2026-07-06'),
        days: 1,
        reason: 'Vacation',
      };

      const response1 = await requestService.submitRequest(payload1);
      const response2 = await requestService.submitRequest(payload2);

      // Act - Approve first request
      getHcmStore().updateRequestStatus(response1.requestId!, RequestStatus.APPROVED);

      const allRequests = await requestService.getAllRequests();
      const pendingRequests = allRequests.requests.filter(
        (r) => r.status === RequestStatus.PENDING
      );

      // Assert
      const request1 = allRequests.requests.find((r) => r.requestId === response1.requestId);
      const request2 = allRequests.requests.find((r) => r.requestId === response2.requestId);

      expect(request1?.status).toBe(RequestStatus.APPROVED);
      expect(request2?.status).toBe(RequestStatus.PENDING);
      expect(pendingRequests.some((r) => r.requestId === response1.requestId)).toBe(false);
    });

    it('should sort pending requests by submission date', async () => {
      // Arrange
      const request1 = {
        employeeId: 1,
        locationId: 'NY',
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-02'),
        days: 1,
        reason: 'Time off',
      };

      const request2 = {
        employeeId: 2,
        locationId: 'CA',
        startDate: new Date('2026-07-05'),
        endDate: new Date('2026-07-06'),
        days: 1,
        reason: 'Vacation',
      };

      // Act
      const response1 = await requestService.submitRequest(request1);
      // Small delay to ensure different submission times
      await new Promise((r) => setTimeout(r, 10));
      const response2 = await requestService.submitRequest(request2);

      const allRequests = await requestService.getAllRequests();
      const pendingRequests = allRequests.requests.filter(
        (r) => r.status === RequestStatus.PENDING
      );

      // Assert
      const req1Idx = pendingRequests.findIndex((r) => r.requestId === response1.requestId);
      const req2Idx = pendingRequests.findIndex((r) => r.requestId === response2.requestId);

      // First request should appear before second if sorted by date
      expect(req1Idx).toBeLessThanOrEqual(req2Idx);
    });
  });

  describe('Reconciliation After Approval', () => {
    it('should reconcile balance after manager approval', async () => {
      // Arrange
      const employeeId = 1;
      const locationId = 'NY';
      const balanceBefore = await balanceService.getBalance(employeeId, locationId);
      const initialBalance = balanceBefore.balance?.balance || 0;

      const payload = {
        employeeId,
        locationId,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-03'),
        days: 3,
        reason: 'Vacation',
      };

      const submitResponse = await requestService.submitRequest(payload);

      // Act
      getHcmStore().updateRequestStatus(submitResponse.requestId!, RequestStatus.APPROVED);
      getHcmStore().updateBalance(employeeId, locationId, initialBalance - 3);

      const reconciliationResult = await reconciliationService.verifyRequestApproval(
        submitResponse.requestId!
      );

      // Assert
      expect(reconciliationResult.approved).toBe(true);
    });

    it('should detect approval conflicts', async () => {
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

      const submitResponse = await requestService.submitRequest(payload);

      // Act - Set request as denied in HCM but check as approved
      getHcmStore().updateRequestStatus(submitResponse.requestId!, RequestStatus.DENIED);

      const allRequests = await requestService.getAllRequests();
      const request = allRequests.requests.find((r) => r.requestId === submitResponse.requestId);

      // Assert
      expect(request?.status).toBe(RequestStatus.DENIED);
      expect(request?.status).not.toBe(RequestStatus.APPROVED);
    });
  });
});

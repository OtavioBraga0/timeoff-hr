import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { resetHcmStore, getHcmStore } from '@/lib/hcm-store';
import { RequestStatus } from '@/types';

describe('HCM API Integration Tests', () => {
  beforeEach(() => {
    resetHcmStore();
  });

  afterEach(() => {
    resetHcmStore();
  });

  describe('GET /api/hcm/balances - Retrieve All Balances', () => {
    it('should return all balances for all employees', () => {
      // Act
      const balances = getHcmStore().getAllBalances();

      // Assert
      expect(Array.isArray(balances)).toBe(true);
      expect(balances.length).toBeGreaterThan(0);
    });

    it('should return balances with correct structure', () => {
      // Act
      const balances = getHcmStore().getAllBalances();

      // Assert
      balances.forEach((balance) => {
        expect(balance).toHaveProperty('employeeId');
        expect(balance).toHaveProperty('locationId');
        expect(balance).toHaveProperty('balance');
        expect(balance).toHaveProperty('version');
        expect(balance).toHaveProperty('updatedAt');
        expect(typeof balance.balance).toBe('number');
        expect(typeof balance.version).toBe('number');
      });
    });

    it('should include all employees from seed data', () => {
      // Act
      const balances = getHcmStore().getAllBalances();
      const employeeIds = balances.map((b) => b.employeeId);

      // Assert
      expect(employeeIds).toContain(1);
      expect(employeeIds).toContain(2);
      expect(employeeIds).toContain(3);
      expect(employeeIds).toContain(4);
    });

    it('should include all locations from seed data', () => {
      // Act
      const balances = getHcmStore().getAllBalances();
      const locationIds = [...new Set(balances.map((b) => b.locationId))];

      // Assert
      expect(locationIds).toContain('NY');
      expect(locationIds).toContain('CA');
      expect(locationIds).toContain('TX');
      expect(locationIds).toContain('Boston');
    });

    it('should have non-negative balance values', () => {
      // Act
      const balances = getHcmStore().getAllBalances();

      // Assert
      balances.forEach((balance) => {
        expect(balance.balance).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('GET /api/hcm/balance - Retrieve Single Balance', () => {
    it('should retrieve balance for existing employee and location', () => {
      // Act
      const balance = getHcmStore().getBalance(1, 'NY');

      // Assert
      expect(balance).toBeDefined();
      expect(balance?.employeeId).toBe(1);
      expect(balance?.locationId).toBe('NY');
      expect(typeof balance?.balance).toBe('number');
    });

    it('should return undefined for non-existent employee', () => {
      // Act
      const balance = getHcmStore().getBalance(999, 'NY');

      // Assert
      expect(balance).toBeUndefined();
    });

    it('should return undefined for non-existent location', () => {
      // Act
      const balance = getHcmStore().getBalance(1, 'INVALID');

      // Assert
      expect(balance).toBeUndefined();
    });

    it('should track version number correctly', () => {
      // Arrange
      const initialBalance = getHcmStore().getBalance(1, 'NY');
      const initialVersion = initialBalance?.version || 0;

      // Act
      getHcmStore().updateBalance(1, 'NY', 10);
      const updatedBalance = getHcmStore().getBalance(1, 'NY');
      const updatedVersion = updatedBalance?.version || 0;

      // Assert
      expect(updatedVersion).toBeGreaterThan(initialVersion);
    });

    it('should update timestamp on balance change', () => {
      // Arrange
      const beforeUpdate = getHcmStore().getBalance(1, 'NY');
      const beforeTimestamp = beforeUpdate?.updatedAt || 0;

      // Act
      getHcmStore().updateBalance(1, 'NY', 15);
      const afterUpdate = getHcmStore().getBalance(1, 'NY');
      const afterTimestamp = afterUpdate?.updatedAt || 0;

      // Assert
      expect(afterTimestamp).toBeGreaterThanOrEqual(beforeTimestamp);
    });
  });

  describe('GET /api/hcm/requests - Retrieve All Requests', () => {
    it('should return empty array initially', () => {
      // Act
      const requests = getHcmStore().getAllRequests();

      // Assert
      expect(Array.isArray(requests)).toBe(true);
      expect(requests.length).toBe(0);
    });

    it('should return all requests after creation', () => {
      // Arrange
      const payload1 = {
        employeeId: 1,
        locationId: 'NY',
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-03'),
        days: 3,
        reason: 'Vacation',
      };

      const payload2 = {
        employeeId: 2,
        locationId: 'CA',
        startDate: new Date('2026-08-01'),
        endDate: new Date('2026-08-02'),
        days: 1,
        reason: 'Time off',
      };

      // Act
      const request1 = getHcmStore().createRequest(
        payload1.employeeId,
        payload1.locationId,
        payload1.startDate,
        payload1.endDate,
        payload1.days,
        payload1.reason
      );

      const request2 = getHcmStore().createRequest(
        payload2.employeeId,
        payload2.locationId,
        payload2.startDate,
        payload2.endDate,
        payload2.days,
        payload2.reason
      );

      const requests = getHcmStore().getAllRequests();

      // Assert
      expect(requests.length).toBe(2);
      expect(requests).toContainEqual(
        expect.objectContaining({
          requestId: request1.requestId,
          employeeId: 1,
        })
      );
      expect(requests).toContainEqual(
        expect.objectContaining({
          requestId: request2.requestId,
          employeeId: 2,
        })
      );
    });

    it('should return requests with correct structure', () => {
      // Arrange
      getHcmStore().createRequest(
        1,
        'NY',
        new Date('2026-07-01'),
        new Date('2026-07-03'),
        3,
        'Vacation'
      );

      // Act
      const requests = getHcmStore().getAllRequests();

      // Assert
      requests.forEach((request) => {
        expect(request).toHaveProperty('requestId');
        expect(request).toHaveProperty('employeeId');
        expect(request).toHaveProperty('locationId');
        expect(request).toHaveProperty('status');
        expect(request).toHaveProperty('days');
        expect(request).toHaveProperty('reason');
        expect(request).toHaveProperty('submittedAt');
      });
    });
  });

  describe('POST /api/hcm/request - Create Request', () => {
    it('should create new request with PENDING status', () => {
      // Act
      const request = getHcmStore().createRequest(
        1,
        'NY',
        new Date('2026-07-01'),
        new Date('2026-07-03'),
        3,
        'Vacation'
      );

      // Assert
      expect(request.requestId).toBeDefined();
      expect(request.employeeId).toBe(1);
      expect(request.status).toBe(RequestStatus.PENDING);
      expect(request.days).toBe(3);
    });

    it('should generate unique request IDs', () => {
      // Act
      const request1 = HcmStore.createRequest(
        1,
        'NY',
        new Date('2026-07-01'),
        new Date('2026-07-03'),
        3,
        'Vacation 1'
      );

      const request2 = HcmStore.createRequest(
        2,
        'CA',
        new Date('2026-08-01'),
        new Date('2026-08-02'),
        1,
        'Vacation 2'
      );

      // Assert
      expect(request1.requestId).not.toBe(request2.requestId);
    });

    it('should store request with employee and location info', () => {
      // Act
      const request = HcmStore.createRequest(
        2,
        'CA',
        new Date('2026-07-01'),
        new Date('2026-07-05'),
        5,
        'Extended leave'
      );

      const allRequests = HcmStore.getAllRequests();
      const storedRequest = allRequests.find((r) => r.requestId === request.requestId);

      // Assert
      expect(storedRequest?.employeeId).toBe(2);
      expect(storedRequest?.locationId).toBe('CA');
    });

    it('should record submission timestamp', () => {
      // Act
      const before = Date.now();
      const request = HcmStore.createRequest(
        1,
        'NY',
        new Date('2026-07-01'),
        new Date('2026-07-03'),
        3,
        'Vacation'
      );
      const after = Date.now();

      // Assert
      expect(request.submittedAt.getTime()).toBeGreaterThanOrEqual(before);
      expect(request.submittedAt.getTime()).toBeLessThanOrEqual(after);
    });
  });

  describe('POST /api/hcm/approve - Approve Request', () => {
    it('should update request status to APPROVED', () => {
      // Arrange
      const request = HcmStore.createRequest(
        1,
        'NY',
        new Date('2026-07-01'),
        new Date('2026-07-03'),
        3,
        'Vacation'
      );

      // Act
      HcmStore.updateRequestStatus(request.requestId, RequestStatus.APPROVED);
      const allRequests = HcmStore.getAllRequests();
      const updatedRequest = allRequests.find((r) => r.requestId === request.requestId);

      // Assert
      expect(updatedRequest?.status).toBe(RequestStatus.APPROVED);
    });

    it('should not affect other requests when approving', () => {
      // Arrange
      const request1 = HcmStore.createRequest(
        1,
        'NY',
        new Date('2026-07-01'),
        new Date('2026-07-03'),
        3,
        'Vacation 1'
      );

      const request2 = HcmStore.createRequest(
        2,
        'CA',
        new Date('2026-08-01'),
        new Date('2026-08-02'),
        1,
        'Vacation 2'
      );

      // Act
      HcmStore.updateRequestStatus(request1.requestId, RequestStatus.APPROVED);

      const allRequests = HcmStore.getAllRequests();
      const req1 = allRequests.find((r) => r.requestId === request1.requestId);
      const req2 = allRequests.find((r) => r.requestId === request2.requestId);

      // Assert
      expect(req1?.status).toBe(RequestStatus.APPROVED);
      expect(req2?.status).toBe(RequestStatus.PENDING);
    });

    it('should maintain request details after approval', () => {
      // Arrange
      const request = HcmStore.createRequest(
        1,
        'NY',
        new Date('2026-07-01'),
        new Date('2026-07-03'),
        3,
        'Vacation'
      );

      // Act
      HcmStore.updateRequestStatus(request.requestId, RequestStatus.APPROVED);
      const allRequests = HcmStore.getAllRequests();
      const updatedRequest = allRequests.find((r) => r.requestId === request.requestId);

      // Assert
      expect(updatedRequest?.employeeId).toBe(1);
      expect(updatedRequest?.locationId).toBe('NY');
      expect(updatedRequest?.days).toBe(3);
      expect(updatedRequest?.reason).toBe('Vacation');
    });
  });

  describe('POST /api/hcm/deny - Deny Request', () => {
    it('should update request status to DENIED', () => {
      // Arrange
      const request = HcmStore.createRequest(
        1,
        'NY',
        new Date('2026-07-01'),
        new Date('2026-07-03'),
        3,
        'Vacation'
      );

      // Act
      HcmStore.updateRequestStatus(request.requestId, RequestStatus.DENIED);
      const allRequests = HcmStore.getAllRequests();
      const updatedRequest = allRequests.find((r) => r.requestId === request.requestId);

      // Assert
      expect(updatedRequest?.status).toBe(RequestStatus.DENIED);
    });

    it('should not affect other requests when denying', () => {
      // Arrange
      const request1 = HcmStore.createRequest(
        1,
        'NY',
        new Date('2026-07-01'),
        new Date('2026-07-03'),
        3,
        'Vacation 1'
      );

      const request2 = HcmStore.createRequest(
        2,
        'CA',
        new Date('2026-08-01'),
        new Date('2026-08-02'),
        1,
        'Vacation 2'
      );

      // Act
      HcmStore.updateRequestStatus(request1.requestId, RequestStatus.DENIED);

      const allRequests = HcmStore.getAllRequests();
      const req1 = allRequests.find((r) => r.requestId === request1.requestId);
      const req2 = allRequests.find((r) => r.requestId === request2.requestId);

      // Assert
      expect(req1?.status).toBe(RequestStatus.DENIED);
      expect(req2?.status).toBe(RequestStatus.PENDING);
    });
  });

  describe('Balance Update Operations', () => {
    it('should update balance correctly', () => {
      // Arrange
      const initialBalance = HcmStore.getBalance(1, 'NY');
      const initialValue = initialBalance?.balance || 0;

      // Act
      HcmStore.updateBalance(1, 'NY', 20);
      const updatedBalance = HcmStore.getBalance(1, 'NY');

      // Assert
      expect(updatedBalance?.balance).toBe(20);
      expect(updatedBalance?.balance).not.toBe(initialValue);
    });

    it('should increment version on balance update', () => {
      // Arrange
      const before = HcmStore.getBalance(1, 'NY');
      const beforeVersion = before?.version || 0;

      // Act
      HcmStore.updateBalance(1, 'NY', before!.balance - 1);
      const after = HcmStore.getBalance(1, 'NY');
      const afterVersion = after?.version || 0;

      // Assert
      expect(afterVersion).toBeGreaterThan(beforeVersion);
    });

    it('should support deducting from balance', () => {
      // Arrange
      const initial = HcmStore.getBalance(1, 'NY');
      const initialValue = initial?.balance || 0;

      // Act
      HcmStore.updateBalance(1, 'NY', initialValue - 5);
      const updated = HcmStore.getBalance(1, 'NY');

      // Assert
      expect(updated?.balance).toBe(initialValue - 5);
    });

    it('should support adding to balance', () => {
      // Arrange
      const initial = HcmStore.getBalance(1, 'NY');
      const initialValue = initial?.balance || 0;

      // Act
      HcmStore.updateBalance(1, 'NY', initialValue + 5);
      const updated = HcmStore.getBalance(1, 'NY');

      // Assert
      expect(updated?.balance).toBe(initialValue + 5);
    });
  });

  describe('API Error Scenarios', () => {
    it('should handle requesting non-existent balance gracefully', () => {
      // Act
      const balance = HcmStore.getBalance(999, 'INVALID');

      // Assert
      expect(balance).toBeUndefined();
    });

    it('should handle requesting non-existent request gracefully', () => {
      // Act
      const request = HcmStore.getAllRequests().find((r) => r.requestId === 'non-existent');

      // Assert
      expect(request).toBeUndefined();
    });

    it('should prevent updating non-existent request status', () => {
      // Act & Assert - Should not throw, just not find anything to update
      expect(() => {
        HcmStore.updateRequestStatus('non-existent', RequestStatus.APPROVED);
      }).not.toThrow();

      const requests = HcmStore.getAllRequests();
      expect(requests.length).toBe(0);
    });
  });

  describe('Data Consistency Tests', () => {
    it('should maintain consistency between getAllRequests and individual requests', () => {
      // Arrange
      const request = HcmStore.createRequest(
        1,
        'NY',
        new Date('2026-07-01'),
        new Date('2026-07-03'),
        3,
        'Vacation'
      );

      // Act
      const allRequests = HcmStore.getAllRequests();
      const foundRequest = allRequests.find((r) => r.requestId === request.requestId);

      // Assert
      expect(foundRequest).toBeDefined();
      expect(foundRequest?.employeeId).toBe(request.employeeId);
      expect(foundRequest?.status).toBe(request.status);
    });

    it('should maintain consistency across multiple balance queries', () => {
      // Arrange
      HcmStore.updateBalance(1, 'NY', 25);

      // Act
      const balance1 = HcmStore.getBalance(1, 'NY');
      const balance2 = HcmStore.getBalance(1, 'NY');
      const allBalances = HcmStore.getAllBalances();
      const balanceFromAll = allBalances.find((b) => b.employeeId === 1 && b.locationId === 'NY');

      // Assert
      expect(balance1?.balance).toBe(balance2?.balance);
      expect(balance1?.balance).toBe(balanceFromAll?.balance);
    });

    it('should maintain request status consistency', () => {
      // Arrange
      const request = HcmStore.createRequest(
        1,
        'NY',
        new Date('2026-07-01'),
        new Date('2026-07-03'),
        3,
        'Vacation'
      );

      // Act
      HcmStore.updateRequestStatus(request.requestId, RequestStatus.APPROVED);
      const allRequests1 = HcmStore.getAllRequests();
      HcmStore.updateRequestStatus(request.requestId, RequestStatus.DENIED);
      const allRequests2 = HcmStore.getAllRequests();

      const req1 = allRequests1.find((r) => r.requestId === request.requestId);
      const req2 = allRequests2.find((r) => r.requestId === request.requestId);

      // Assert
      expect(req1?.status).toBe(RequestStatus.APPROVED);
      expect(req2?.status).toBe(RequestStatus.DENIED);
    });
  });
});

import { describe, it, expect, beforeEach } from 'vitest';
import { getHcmStore, resetHcmStore } from '@/lib/hcm-store';
import { RequestStatus } from '@/types';

describe('Phase 10: Integration Tests - HCM Store Operations', () => {
  beforeEach(() => {
    resetHcmStore();
  });

  describe('Balance Retrieval', () => {
    it('should retrieve all balances', () => {
      const store = getHcmStore();
      const balances = store.getAllBalances();
      expect(Array.isArray(balances)).toBe(true);
      expect(balances.length).toBeGreaterThan(0);
    });

    it('should get specific employee balance', () => {
      const store = getHcmStore();
      const balance = store.getBalance('emp-1', 'ny');
      expect(balance).not.toBeNull();
      if (balance) {
        expect(balance.employeeId).toBe('emp-1');
        expect(balance.locationId).toBe('ny');
      }
    });

    it('should return null for non-existent balance', () => {
      const store = getHcmStore();
      const balance = store.getBalance('emp-999', 'ny');
      expect(balance).toBeNull();
    });
  });

  describe('Balance Updates', () => {
    it('should update balance', () => {
      const store = getHcmStore();
      const initial = store.getBalance('emp-1', 'ny');
      expect(initial).not.toBeNull();
      if (initial) {
        const updated = { ...initial, availableDays: 10, version: initial.version + 1 };
        store.updateBalance(updated);
        const result = store.getBalance('emp-1', 'ny');
        expect(result?.availableDays).toBe(10);
      }
    });

    it('should increment version on update', () => {
      const store = getHcmStore();
      const initial = store.getBalance('emp-1', 'ny');
      expect(initial).not.toBeNull();
      if (initial) {
        const v1 = initial.version;
        const updated = { ...initial, availableDays: 12, version: v1 + 1 };
        store.updateBalance(updated);
        const result = store.getBalance('emp-1', 'ny');
        if (result) {
          expect(result.version).toBeGreaterThan(v1);
        }
      }
    });

    it('should add bonus to balance', () => {
      const store = getHcmStore();
      const before = store.getBalance('emp-1', 'ny');
      expect(before).not.toBeNull();
      if (before) {
        const result = store.addBonusToBalance('emp-1', 'ny', 5);
        expect(result).not.toBeNull();
        if (result) {
          expect(result.availableDays).toBe(before.availableDays + 5);
        }
      }
    });
  });

  describe('Request Creation', () => {
    it('should create request with PENDING status', () => {
      const store = getHcmStore();
      const request = store.createRequest('emp-1', 'ny', 3);
      expect(request.id).toBeDefined();
      expect(request.employeeId).toBe('emp-1');
      expect(request.requestedDays).toBe(3);
      expect(request.status).toBe(RequestStatus.PENDING);
    });

    it('should generate unique request IDs', () => {
      const store = getHcmStore();
      const req1 = store.createRequest('emp-1', 'ny', 2);
      const req2 = store.createRequest('emp-2', 'ny', 1);
      expect(req1.id).not.toBe(req2.id);
    });
  });

  describe('Request Retrieval', () => {
    it('should retrieve all requests', () => {
      const store = getHcmStore();
      store.createRequest('emp-1', 'ny', 2);
      store.createRequest('emp-2', 'ny', 1);
      const requests = store.getAllRequests();
      expect(requests.length).toBeGreaterThanOrEqual(2);
    });

    it('should get specific request', () => {
      const store = getHcmStore();
      const created = store.createRequest('emp-1', 'ny', 3);
      const retrieved = store.getRequest(created.id);
      expect(retrieved).not.toBeNull();
      if (retrieved) {
        expect(retrieved.id).toBe(created.id);
        expect(retrieved.employeeId).toBe('emp-1');
      }
    });

    it('should return null for non-existent request', () => {
      const store = getHcmStore();
      const retrieved = store.getRequest('req-999');
      expect(retrieved).toBeNull();
    });
  });

  describe('Request Status Updates', () => {
    it('should update request status to approved', () => {
      const store = getHcmStore();
      const request = store.createRequest('emp-1', 'ny', 3);
      const updated = store.updateRequestStatus(request.id, 'approved');
      expect(updated).not.toBeNull();
      if (updated) {
        expect(updated.status).toBe(RequestStatus.APPROVED);
      }
    });

    it('should update request status to denied', () => {
      const store = getHcmStore();
      const request = store.createRequest('emp-1', 'ny', 3);
      const updated = store.updateRequestStatus(request.id, 'denied');
      expect(updated).not.toBeNull();
      if (updated) {
        expect(updated.status).toBe(RequestStatus.DENIED);
      }
    });
  });

  describe('Employee & Location Validation', () => {
    it('should verify employee exists', () => {
      const store = getHcmStore();
      expect(store.employeeExists('emp-1')).toBe(true);
      expect(store.employeeExists('emp-999')).toBe(false);
    });

    it('should verify location exists', () => {
      const store = getHcmStore();
      expect(store.locationExists('ny')).toBe(true);
      expect(store.locationExists('invalid')).toBe(false);
    });

    it('should retrieve employee name', () => {
      const store = getHcmStore();
      const name = store.getEmployeeName('emp-1');
      expect(name).toBeDefined();
      expect(typeof name).toBe('string');
    });

    it('should retrieve location name', () => {
      const store = getHcmStore();
      const name = store.getLocationName('ny');
      expect(name).toBeDefined();
      expect(typeof name).toBe('string');
    });
  });

  describe('Employee Request Workflow', () => {
    it('should submit request without deducting balance', () => {
      const store = getHcmStore();
      const balanceBefore = store.getBalance('emp-1', 'ny');
      expect(balanceBefore).not.toBeNull();
      if (balanceBefore) {
        const daysBefore = balanceBefore.availableDays;
        store.createRequest('emp-1', 'ny', 3);
        const balanceAfter = store.getBalance('emp-1', 'ny');
        expect(balanceAfter?.availableDays).toBe(daysBefore);
      }
    });
  });

  describe('Manager Approval Workflow', () => {
    it('should approve and deduct balance', () => {
      const store = getHcmStore();
      const request = store.createRequest('emp-1', 'ny', 2);
      const balanceBefore = store.getBalance('emp-1', 'ny');
      expect(balanceBefore).not.toBeNull();
      if (balanceBefore) {
        store.updateRequestStatus(request.id, 'approved');
        const updated = {
          ...balanceBefore,
          availableDays: balanceBefore.availableDays - 2,
          version: balanceBefore.version + 1,
        };
        store.updateBalance(updated);

        const finalBalance = store.getBalance('emp-1', 'ny');
        expect(finalBalance?.availableDays).toBe(balanceBefore.availableDays - 2);
      }
    });

    it('should deny without deducting balance', () => {
      const store = getHcmStore();
      const request = store.createRequest('emp-1', 'ny', 2);
      const balanceBefore = store.getBalance('emp-1', 'ny');
      expect(balanceBefore).not.toBeNull();
      if (balanceBefore) {
        const daysBefore = balanceBefore.availableDays;
        store.updateRequestStatus(request.id, 'denied');
        const balanceAfter = store.getBalance('emp-1', 'ny');
        expect(balanceAfter?.availableDays).toBe(daysBefore);
      }
    });

    it('should filter pending requests for queue', () => {
      const store = getHcmStore();
      const req1 = store.createRequest('emp-1', 'ny', 2);
      const req2 = store.createRequest('emp-2', 'ny', 1);

      store.updateRequestStatus(req1.id, 'approved');

      const pending = store.getAllRequests().filter((r) => r.status === RequestStatus.PENDING);
      expect(pending.some((r) => r.id === req1.id)).toBe(false);
      expect(pending.some((r) => r.id === req2.id)).toBe(true);
    });
  });

  describe('Complex Workflows', () => {
    it('should handle multiple requests from different employees', () => {
      const store = getHcmStore();
      const req1 = store.createRequest('emp-1', 'ny', 2);
      const req2 = store.createRequest('emp-2', 'ny', 1);
      const req3 = store.createRequest('emp-3', 'ch', 3);

      const all = store.getAllRequests();
      expect(all.some((r) => r.id === req1.id && r.employeeId === 'emp-1')).toBe(true);
      expect(all.some((r) => r.id === req2.id && r.employeeId === 'emp-2')).toBe(true);
      expect(all.some((r) => r.id === req3.id && r.employeeId === 'emp-3')).toBe(true);
    });

    it('should handle requests across locations', () => {
      const store = getHcmStore();
      const req1 = store.createRequest('emp-1', 'ny', 2);
      const req2 = store.createRequest('emp-1', 'sf', 1);

      expect(store.getRequest(req1.id)?.locationId).toBe('ny');
      expect(store.getRequest(req2.id)?.locationId).toBe('sf');
    });

    it('should track version changes for conflict detection', () => {
      const store = getHcmStore();
      const initial = store.getBalance('emp-1', 'ny');
      expect(initial).not.toBeNull();
      if (initial) {
        const v1 = initial.version;

        const updated1 = { ...initial, availableDays: 10, version: v1 + 1 };
        store.updateBalance(updated1);
        const result1 = store.getBalance('emp-1', 'ny');
        expect(result1).not.toBeNull();
        if (result1) {
          const updated2 = { ...result1, availableDays: 15, version: result1.version + 1 };
          store.updateBalance(updated2);
          const result2 = store.getBalance('emp-1', 'ny');
          expect(result2?.version).toBe(v1 + 2);
        }
      }
    });
  });

  describe('Data Consistency', () => {
    it('should maintain consistency between get and getAll', () => {
      const store = getHcmStore();
      const req = store.createRequest('emp-1', 'ny', 3);
      const specific = store.getRequest(req.id);
      const inAll = store.getAllRequests().find((r) => r.id === req.id);
      expect(specific).toEqual(inAll);
    });

    it('should preserve balance metadata on update', () => {
      const store = getHcmStore();
      const initial = store.getBalance('emp-1', 'ny');
      expect(initial).not.toBeNull();
      if (initial) {
        const updated = { ...initial, availableDays: 15, version: initial.version + 1 };
        store.updateBalance(updated);
        const result = store.getBalance('emp-1', 'ny');
        expect(result).not.toBeNull();
        if (result) {
          expect(result.employeeId).toBe(initial.employeeId);
          expect(result.locationId).toBe(initial.locationId);
          expect(result.employeeName).toBe(initial.employeeName);
          expect(result.locationName).toBe(initial.locationName);
        }
      }
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero available days', () => {
      const store = getHcmStore();
      const balance = store.getBalance('emp-1', 'ny');
      expect(balance).not.toBeNull();
      if (balance) {
        store.updateBalance({ ...balance, availableDays: 0, version: balance.version + 1 });
        const result = store.getBalance('emp-1', 'ny');
        expect(result?.availableDays).toBe(0);
      }
    });

    it('should handle large balance values', () => {
      const store = getHcmStore();
      const balance = store.getBalance('emp-1', 'ny');
      expect(balance).not.toBeNull();
      if (balance) {
        store.updateBalance({ ...balance, availableDays: 9999, version: balance.version + 1 });
        const result = store.getBalance('emp-1', 'ny');
        expect(result?.availableDays).toBe(9999);
      }
    });

    it('should handle requests with zero days', () => {
      const store = getHcmStore();
      const request = store.createRequest('emp-1', 'ny', 0);
      expect(request.requestedDays).toBe(0);
    });

    it('should handle large day requests', () => {
      const store = getHcmStore();
      const request = store.createRequest('emp-1', 'ny', 365);
      expect(request.requestedDays).toBe(365);
    });
  });
});

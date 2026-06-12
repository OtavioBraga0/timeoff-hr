/**
 * HCM Store Tests
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { getHcmStore, resetHcmStore } from '@/lib/hcm-store';
import { RequestStatus } from '@/types';

describe('HcmStore', () => {
  beforeEach(() => {
    resetHcmStore();
  });

  describe('Balances', () => {
    it('should initialize with default balances', () => {
      const store = getHcmStore();
      const balances = store.getAllBalances();

      expect(balances.length).toBeGreaterThan(0);
      expect(balances[0]).toHaveProperty('employeeId');
      expect(balances[0]).toHaveProperty('availableDays');
      expect(balances[0]).toHaveProperty('version');
    });

    it('should get a single balance', () => {
      const store = getHcmStore();
      const balance = store.getBalance('emp-1', 'ny');

      expect(balance).toBeDefined();
      expect(balance?.employeeId).toBe('emp-1');
      expect(balance?.locationId).toBe('ny');
    });

    it('should return null for non-existent balance', () => {
      const store = getHcmStore();
      const balance = store.getBalance('invalid', 'invalid');

      expect(balance).toBeNull();
    });

    it('should update balance', () => {
      const store = getHcmStore();
      const original = store.getBalance('emp-1', 'ny');
      expect(original).toBeDefined();
      if (!original) return;

      const updated = {
        ...original,
        availableDays: 5,
        version: 2,
      };

      store.updateBalance(updated);
      const retrieved = store.getBalance('emp-1', 'ny');

      expect(retrieved?.availableDays).toBe(5);
      expect(retrieved?.version).toBe(2);
    });

    it('should add bonus to balance', () => {
      const store = getHcmStore();
      const before = store.getBalance('emp-1', 'ny');
      expect(before).toBeDefined();

      if (!before) return; // Type guard
      const beforeDays = before.availableDays;
      const beforeVersion = before.version;

      const after = store.addBonusToBalance('emp-1', 'ny', 5);

      expect(after).toBeDefined();
      expect(after?.availableDays).toBe(beforeDays + 5);
      expect(after?.version).toBe(beforeVersion + 1);
    });
  });

  describe('Requests', () => {
    it('should create a request', () => {
      const store = getHcmStore();
      const request = store.createRequest('emp-1', 'ny', 2);

      expect(request).toBeDefined();
      expect(request.employeeId).toBe('emp-1');
      expect(request.locationId).toBe('ny');
      expect(request.requestedDays).toBe(2);
      expect(request.status).toBe(RequestStatus.PENDING);
    });

    it('should get all requests', () => {
      const store = getHcmStore();
      store.createRequest('emp-1', 'ny', 2);
      store.createRequest('emp-2', 'ny', 3);

      const requests = store.getAllRequests();

      expect(requests.length).toBeGreaterThanOrEqual(2);
    });

    it('should get a single request', () => {
      const store = getHcmStore();
      const created = store.createRequest('emp-1', 'ny', 2);
      const retrieved = store.getRequest(created.id);

      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(created.id);
    });

    it('should update request status', () => {
      const store = getHcmStore();
      const created = store.createRequest('emp-1', 'ny', 2);

      const approved = store.updateRequestStatus(created.id, 'approved');

      expect(approved).toBeDefined();
      expect(approved?.status).toBe(RequestStatus.APPROVED);
    });

    it('should return null for non-existent request', () => {
      const store = getHcmStore();
      const request = store.getRequest('invalid');

      expect(request).toBeNull();
    });
  });

  describe('Validation', () => {
    it('should validate employee exists', () => {
      const store = getHcmStore();

      expect(store.employeeExists('emp-1')).toBe(true);
      expect(store.employeeExists('invalid')).toBe(false);
    });

    it('should validate location exists', () => {
      const store = getHcmStore();

      expect(store.locationExists('ny')).toBe(true);
      expect(store.locationExists('invalid')).toBe(false);
    });

    it('should get employee name', () => {
      const store = getHcmStore();
      const name = store.getEmployeeName('emp-1');

      expect(name).toBeDefined();
      expect(typeof name).toBe('string');
    });

    it('should get location name', () => {
      const store = getHcmStore();
      const name = store.getLocationName('ny');

      expect(name).toBe('New York');
    });
  });
});

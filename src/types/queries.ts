/**
 * Query Key Types
 *
 * Canonical query key definitions for TanStack Query.
 * Ensures consistency across the application.
 */

/**
 * Query Key Factory
 * Centralized definition of query keys following canonical structure
 */
export const queryKeyFactory = {
  balances: {
    all: ['balances'] as const,
    lists: () => [...queryKeyFactory.balances.all, 'list'] as const,
    list: () => queryKeyFactory.balances.lists(),
    details: () => [...queryKeyFactory.balances.all, 'detail'] as const,
    detail: (employeeId: string, locationId: string) =>
      [...queryKeyFactory.balances.details(), employeeId, locationId] as const,
  },
  requests: {
    all: ['requests'] as const,
    lists: () => [...queryKeyFactory.requests.all, 'list'] as const,
    list: () => queryKeyFactory.requests.lists(),
    details: () => [...queryKeyFactory.requests.all, 'detail'] as const,
    detail: (requestId: string) => [...queryKeyFactory.requests.details(), requestId] as const,
    pending: () => [...queryKeyFactory.requests.lists(), 'pending'] as const,
  },
} as const;

/**
 * Mutation Key Types
 */
export const mutationKeyFactory = {
  submitRequest: ['mutation', 'submitRequest'] as const,
  approveRequest: ['mutation', 'approveRequest'] as const,
  denyRequest: ['mutation', 'denyRequest'] as const,
} as const;

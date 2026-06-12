/**
 * useBalance Hook
 *
 * Fetches a single balance with polling.
 * Includes status tracking (fresh, stale, reconciling, updated).
 */

import { useQuery } from '@tanstack/react-query';
import { getBalance } from '@/features/hcm/services/balance.service';
import { queryKeyFactory, BalanceStatus, SyncState } from '@/types';
import { useMemo } from 'react';

const POLLING_INTERVAL = 15 * 1000; // 15 seconds
const STALE_THRESHOLD = 30 * 1000; // 30 seconds

export interface UseBalanceOptions {
  enabled?: boolean;
  pollingEnabled?: boolean;
}

export interface BalanceWithStatus {
  employeeId: string;
  employeeName: string;
  locationId: string;
  locationName: string;
  availableDays: number;
  version: number;
  lastSyncedAt: string;
  status: BalanceStatus;
  syncState: SyncState;
  isStale: boolean;
  lastLocalUpdate: number;
}

export function useBalance(
  employeeId: string,
  locationId: string,
  options: UseBalanceOptions = {}
) {
  const { enabled = true, pollingEnabled = true } = options;

  const query = useQuery({
    queryKey: queryKeyFactory.balances.detail(employeeId, locationId),
    queryFn: () => getBalance(employeeId, locationId),
    enabled: enabled && !!employeeId && !!locationId,
    staleTime: POLLING_INTERVAL,
    refetchInterval: pollingEnabled ? POLLING_INTERVAL : false,
    refetchIntervalInBackground: false, // Only poll when page is focused
    gcTime: 1000 * 60 * 5, // 5 minutes
  });

  // Compute status based on staleness
  const balanceWithStatus = useMemo<BalanceWithStatus | undefined>(() => {
    if (!query.data) return undefined;

    const now = Date.now();
    const lastSync = new Date(query.data.lastSyncedAt).getTime();
    const timeSinceSync = now - lastSync;
    const isStale = timeSinceSync > STALE_THRESHOLD;

    let status = BalanceStatus.FRESH;
    if (query.isPending) {
      status = BalanceStatus.RECONCILING;
    } else if (isStale) {
      status = BalanceStatus.STALE;
    }

    return {
      ...query.data,
      status,
      syncState: query.isPending ? SyncState.SYNCING : SyncState.SUCCESS,
      isStale,
      lastLocalUpdate: now,
    };
  }, [query.data, query.isPending]);

  return {
    ...query,
    balance: balanceWithStatus,
    status: balanceWithStatus?.status,
    isStale: balanceWithStatus?.isStale ?? false,
  };
}

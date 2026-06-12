/**
 * useBalances Hook
 *
 * Fetches all balances for initial hydration.
 */

import { useQuery } from '@tanstack/react-query';
import { getAllBalances } from '@/features/hcm/services/balance.service';
import { queryKeyFactory } from '@/types';

export function useBalances() {
  return useQuery({
    queryKey: queryKeyFactory.balances.list(),
    queryFn: getAllBalances,
    staleTime: 1000 * 60, // 1 minute
    gcTime: 1000 * 60 * 5, // 5 minutes
  });
}

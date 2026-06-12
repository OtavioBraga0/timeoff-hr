/**
 * useRequests Hook
 *
 * Fetches all pending requests for manager view.
 */

import { useQuery } from '@tanstack/react-query';
import { getPendingRequests } from '@/features/hcm/services/request.service';
import { queryKeyFactory } from '@/types';

export function useRequests() {
  return useQuery({
    queryKey: queryKeyFactory.requests.pending(),
    queryFn: getPendingRequests,
    staleTime: 1000 * 10, // 10 seconds
    refetchInterval: 1000 * 15, // Refetch every 15 seconds
    refetchIntervalInBackground: false,
    gcTime: 1000 * 60 * 5, // 5 minutes
  });
}

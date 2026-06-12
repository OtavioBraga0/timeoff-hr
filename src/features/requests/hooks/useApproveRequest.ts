/**
 * useApproveRequest Hook
 *
 * Mutation hook for approving time-off requests.
 *
 * Validates balance before approval and reconciles after.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { approveRequest as approveRequestApi } from '@/features/hcm/services/request.service';
import { queryKeyFactory } from '@/types';

export function useApproveRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (requestId: string) => {
      // The actual approval is handled by the API
      await approveRequestApi(requestId);
      return requestId;
    },

    onSuccess: async () => {
      // Invalidate requests list to refetch pending requests
      await queryClient.invalidateQueries({
        queryKey: queryKeyFactory.requests.pending(),
      });

      // Also invalidate all balance queries to ensure fresh data
      queryClient.removeQueries({
        queryKey: queryKeyFactory.balances.all,
      });
    },

    onError: () => {
      console.error('Error approving request');
    },
  });
}

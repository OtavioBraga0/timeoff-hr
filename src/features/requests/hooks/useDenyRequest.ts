/**
 * useDenyRequest Hook
 *
 * Mutation hook for denying time-off requests.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { denyRequest as denyRequestApi } from '@/features/hcm/services/request.service';
import { queryKeyFactory } from '@/types';

export function useDenyRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (requestId: string) => {
      const result = await denyRequestApi(requestId);
      return { result, requestId };
    },

    onSuccess: async () => {
      // Invalidate requests list to refetch pending requests
      await queryClient.invalidateQueries({
        queryKey: queryKeyFactory.requests.pending(),
      });
    },

    onError: (error: unknown) => {
      console.error('Error denying request:', error);
    },
  });
}

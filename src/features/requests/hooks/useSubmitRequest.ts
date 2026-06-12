/**
 * useSubmitRequest Hook
 *
 * Mutation hook for submitting time-off requests.
 *
 * Implements the complete lifecycle:
 * onMutate → optimistic update → server request → reconciliation → confirm/rollback
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { submitRequest as submitRequestApi } from '@/features/hcm/services/request.service';
import {
  reconcileBalance,
  ReconciliationOutcome,
} from '@/features/hcm/services/reconciliation.service';
import { queryKeyFactory } from '@/types';
import type { SubmitRequestPayload } from '@/types';

export interface SubmitRequestContext {
  previousBalanceData?: unknown;
  optimisticBalanceDays?: number;
  optimisticBalanceVersion?: number;
}

export function useSubmitRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: SubmitRequestPayload) => {
      // Step 1: Submit request to HCM
      await submitRequestApi(payload);
      return payload;
    },

    onMutate: async (payload: SubmitRequestPayload) => {
      // Step 1: Cancel any in-flight queries to prevent overwriting optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeyFactory.balances.detail(payload.employeeId, payload.locationId),
      });

      // Step 2: Get previous balance data for rollback
      const previousBalanceData = queryClient.getQueryData(
        queryKeyFactory.balances.detail(payload.employeeId, payload.locationId)
      );

      // Step 3: Optimistically update balance
      const previousBalance = previousBalanceData as
        | { availableDays: number; version: number }
        | undefined;

      if (previousBalance) {
        const optimisticBalance = {
          ...previousBalance,
          availableDays: previousBalance.availableDays - payload.requestedDays,
          // Don't increment version - that's only on server
        };

        queryClient.setQueryData(
          queryKeyFactory.balances.detail(payload.employeeId, payload.locationId),
          optimisticBalance
        );

        return {
          previousBalanceData,
          optimisticBalanceDays: optimisticBalance.availableDays,
          optimisticBalanceVersion: optimisticBalance.version,
        } as SubmitRequestContext;
      }

      return { previousBalanceData } as SubmitRequestContext;
    },

    onSuccess: async (payload, _variables, context) => {
      const ctx = context as SubmitRequestContext;

      // Step 2: Reconcile with authoritative balance
      if (ctx.optimisticBalanceDays !== undefined && ctx.optimisticBalanceVersion !== undefined) {
        const reconciliation = await reconcileBalance(
          payload.employeeId,
          payload.locationId,
          ctx.optimisticBalanceDays,
          ctx.optimisticBalanceVersion
        );

        if (
          reconciliation.outcome === ReconciliationOutcome.MATCH ||
          reconciliation.outcome === ReconciliationOutcome.MISMATCH
        ) {
          // Update with authoritative balance
          if (reconciliation.authoritative) {
            queryClient.setQueryData(
              queryKeyFactory.balances.detail(payload.employeeId, payload.locationId),
              reconciliation.authoritative
            );
          }
        }
      }

      // Step 3: Invalidate requests list
      await queryClient.invalidateQueries({
        queryKey: queryKeyFactory.requests.pending(),
      });
    },

    onError: (_error: unknown, _variables, context) => {
      const ctx = context as SubmitRequestContext;

      // Rollback optimistic update
      if (ctx.previousBalanceData) {
        queryClient.setQueryData(
          queryKeyFactory.balances.detail(_variables.employeeId, _variables.locationId),
          ctx.previousBalanceData
        );
      }
    },
  });
}

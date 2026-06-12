/**
 * Validation Types
 *
 * Types and schemas for request validation using Zod.
 * Ensures all inputs are validated before being sent to the HCM service.
 */

import { z } from 'zod';

/**
 * Submit Request Validation Schema
 * Validates user input for time-off request submissions
 */
export const submitRequestSchema = z.object({
  locationId: z
    .string()
    .min(1, 'Location is required')
    .describe('The location ID for the time-off request'),
  requestedDays: z
    .number()
    .int('Days must be a whole number')
    .positive('Must request at least 1 day')
    .describe('Number of days to request'),
});

export type SubmitRequestInput = z.infer<typeof submitRequestSchema>;

/**
 * Approve Request Validation Schema
 */
export const approveRequestSchema = z.object({
  requestId: z.string().min(1, 'Request ID is required').describe('The request ID to approve'),
});

export type ApproveRequestInput = z.infer<typeof approveRequestSchema>;

/**
 * Deny Request Validation Schema
 */
export const denyRequestSchema = z.object({
  requestId: z.string().min(1, 'Request ID is required').describe('The request ID to deny'),
});

export type DenyRequestInput = z.infer<typeof denyRequestSchema>;

/**
 * Result of validation
 */
export type ValidationResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      errors: Record<string, string>;
    };

/**
 * Validate submit request input
 */
export function validateSubmitRequest(input: unknown): ValidationResult<SubmitRequestInput> {
  const result = submitRequestSchema.safeParse(input);

  if (result.success) {
    return {
      success: true,
      data: result.data,
    };
  }

  const errors: Record<string, string> = {};
  result.error.issues.forEach((issue) => {
    const path = issue.path.join('.');
    errors[path] = issue.message;
  });

  return {
    success: false,
    errors,
  };
}

/**
 * Validate approve request input
 */
export function validateApproveRequest(input: unknown): ValidationResult<ApproveRequestInput> {
  const result = approveRequestSchema.safeParse(input);

  if (result.success) {
    return {
      success: true,
      data: result.data,
    };
  }

  const errors: Record<string, string> = {};
  result.error.issues.forEach((issue) => {
    const path = issue.path.join('.');
    errors[path] = issue.message;
  });

  return {
    success: false,
    errors,
  };
}

/**
 * Validate deny request input
 */
export function validateDenyRequest(input: unknown): ValidationResult<DenyRequestInput> {
  const result = denyRequestSchema.safeParse(input);

  if (result.success) {
    return {
      success: true,
      data: result.data,
    };
  }

  const errors: Record<string, string> = {};
  result.error.issues.forEach((issue) => {
    const path = issue.path.join('.');
    errors[path] = issue.message;
  });

  return {
    success: false,
    errors,
  };
}

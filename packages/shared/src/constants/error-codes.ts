/**
 * Standard Error Codes aligned with SRS v1.1.0 §5.2 (SRS-ERR-01..12)
 */
export const ERROR_CODES = {
  VALIDATION_FAILED: 'VALIDATION_FAILED', // SRS-ERR-01 (422)
  CONFLICT_DUPLICATE: 'CONFLICT_DUPLICATE', // SRS-ERR-02 (409)
  CONFLICT_SCHEDULE: 'CONFLICT_SCHEDULE', // SRS-ERR-02 (409)
  UNAUTHORIZED: 'UNAUTHORIZED', // SRS-ERR-03 (401)
  FORBIDDEN: 'FORBIDDEN', // SRS-ERR-03 (403)
  TENANT_ACCESS_DENIED: 'TENANT_ACCESS_DENIED', // SRS-ERR-04 (403/404)
  OPTIMISTIC_LOCK_CONFLICT: 'OPTIMISTIC_LOCK_CONFLICT', // SRS-ERR-05 (409)
  IDEMPOTENCY_CONFLICT: 'IDEMPOTENCY_CONFLICT', // SRS-ERR-06 (409)
  INVALID_STATE_TRANSITION: 'INVALID_STATE_TRANSITION', // SRS-ERR-08 (409)
  REFERENTIAL_INTEGRITY_RESTRICT: 'REFERENTIAL_INTEGRITY_RESTRICT', // SRS-ERR-08 (409)
  EXTERNAL_PROVIDER_ERROR: 'EXTERNAL_PROVIDER_ERROR', // SRS-ERR-09 / SRS-ERR-10
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR', // SRS-ERR-07 (500)
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export interface ErrorDetail {
  field?: string;
  code?: string;
  message: string;
}

/**
 * Standard JSON Error Envelope (SRS-IF-API-04)
 */
export interface StandardErrorEnvelope {
  error: {
    code: ErrorCode | string;
    message: string;
    details: ErrorDetail[];
    request_id: string;
    timestamp: string;
  };
}

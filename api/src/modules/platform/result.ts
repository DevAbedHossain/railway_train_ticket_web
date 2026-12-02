/** Shared application-service result shape (API_DESIGN.md sections 5.3/5.4). */

export type ServiceIssue = {
    path: string;
    code: string;
    message: string;
};

export type ServiceResult<T> =
    | { ok: true; data: T }
    | {
          ok: false;
          status: number;
          code: string;
          message: string;
          issues?: ServiceIssue[];
      };

export function validationError(message: string, issues: ServiceIssue[]): ServiceResult<never> {
    return { ok: false, status: 400, code: "VALIDATION_ERROR", message, issues };
}

export function failure(
    status: number,
    code: string,
    message: string,
    issues?: ServiceIssue[]
): ServiceResult<never> {
    return { ok: false, status, code, message, ...(issues && issues.length > 0 ? { issues } : {}) };
}

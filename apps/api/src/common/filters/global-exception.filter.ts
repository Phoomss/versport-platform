import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ERROR_CODES, type StandardErrorEnvelope } from '@versport/shared';

/**
 * Global Exception Filter (SRS-IF-API-04 & RBA-17)
 * Guarantees uniform JSON Error Envelope and strips stack traces / SQL details in production.
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttp = exception instanceof HttpException;
    const status = isHttp ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const requestId =
      (request.headers['x-request-id'] as string | undefined) ?? 'unknown-request-id';

    let message = 'Internal server error';
    let code: string = ERROR_CODES.INTERNAL_SERVER_ERROR;
    let details: StandardErrorEnvelope['error']['details'] = [];

    if (isHttp) {
      const exceptionResponse = exception.getResponse();
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
        code = status === HttpStatus.TOO_MANY_REQUESTS ? 'TOO_MANY_REQUESTS' : `HTTP_${status}`;
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const resObj = exceptionResponse as Record<string, unknown>;
        message = typeof resObj.message === 'string' ? resObj.message : exception.message;
        code =
          typeof resObj.code === 'string'
            ? resObj.code
            : status === HttpStatus.TOO_MANY_REQUESTS
              ? 'TOO_MANY_REQUESTS'
              : `HTTP_${status}`;
        if (Array.isArray(resObj.details)) {
          details = resObj.details as StandardErrorEnvelope['error']['details'];
        }
        if (typeof resObj.retryAfterSeconds === 'number' && resObj.retryAfterSeconds > 0) {
          response.setHeader('Retry-After', String(Math.ceil(resObj.retryAfterSeconds)));
        }
      }
    }

    const payload: StandardErrorEnvelope = {
      error: {
        code,
        message,
        details,
        request_id: requestId,
        timestamp: new Date().toISOString(),
      },
    };

    response.status(status).json(payload);
  }
}

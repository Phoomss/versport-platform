import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';
import type { Observable } from 'rxjs';

const REQUEST_ID_HEADER = 'x-request-id';

/**
 * Attaches or preserves `x-request-id` on every HTTP request and response (SRS-IF-API-04).
 */
@Injectable()
export class RequestIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() === 'http') {
      const httpCtx = context.switchToHttp();
      const request = httpCtx.getRequest<Request>();
      const response = httpCtx.getResponse<Response>();

      const existingHeader = request.headers[REQUEST_ID_HEADER];
      const requestId =
        typeof existingHeader === 'string' && existingHeader.trim().length > 0
          ? existingHeader.trim().slice(0, 128)
          : randomUUID();

      request.headers[REQUEST_ID_HEADER] = requestId;
      response.setHeader(REQUEST_ID_HEADER, requestId);
    }

    return next.handle();
  }
}

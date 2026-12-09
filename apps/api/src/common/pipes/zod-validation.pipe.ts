import {
  ArgumentMetadata,
  Injectable,
  PipeTransform,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ERROR_CODES, type ErrorDetail } from '@versport/shared';
import type { ZodSchema } from 'zod';

/**
 * Zod Validation Pipe (SRS-ERR-01: 422 Unprocessable Entity with Standard Error Envelope details).
 */
@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) {}

  transform(value: unknown, _metadata: ArgumentMetadata): unknown {
    const parsed = this.schema.safeParse(value);
    if (!parsed.success) {
      const details: ErrorDetail[] = parsed.error.issues.map((issue) => ({
        field: issue.path.length > 0 ? issue.path.join('.') : undefined,
        code: issue.code,
        message: issue.message,
      }));

      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Validation failed',
        details,
      });
    }

    return parsed.data;
  }
}

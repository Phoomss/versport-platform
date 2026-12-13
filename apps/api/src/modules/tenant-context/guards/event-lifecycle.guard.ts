import {
  CanActivate,
  ConflictException,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ERROR_CODES } from '@versport/shared';
import { ALLOW_ARCHIVED_WRITE_KEY } from '../decorators/tenant-context.decorators';
import type { TenantAuthenticatedRequest } from '../interfaces/tenant-context.interfaces';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Layer 2 Security Guard (Part B): Event Lifecycle Enforcement
 * (BR-001, FR-13.4, AC-BR-05, AC-FR-36).
 *
 * Enforces read-only access for `archived` events across all event-scoped mutating endpoints.
 */
@Injectable()
export class EventLifecycleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== 'http') {
      return true;
    }

    const request = context.switchToHttp().getRequest<TenantAuthenticatedRequest>();
    const event = request.event;

    if (!event) {
      throw new NotFoundException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Event context is missing',
      });
    }

    const method = request.method?.toUpperCase() ?? 'GET';
    if (!MUTATING_METHODS.has(method)) {
      return true;
    }

    if (event.status === 'suspended') {
      throw new ForbiddenException({
        code: 'EVENT_SUSPENDED',
        message: 'Suspended events are temporarily frozen and cannot be modified',
      });
    }

    if (event.status === 'archived') {
      const allowArchivedWrite = this.reflector.getAllAndOverride<boolean>(
        ALLOW_ARCHIVED_WRITE_KEY,
        [context.getHandler(), context.getClass()],
      );

      if (!allowArchivedWrite) {
        throw new ConflictException({
          code: ERROR_CODES.INVALID_STATE_TRANSITION,
          message: 'Archived events are read-only and cannot be modified',
        });
      }
    }

    return true;
  }
}

import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { AuthenticatedUser } from '../../modules/auth/interfaces/auth.interfaces';

type RequestWithUser = Request & { user?: AuthenticatedUser };

/**
 * Extracts the Layer 1 authenticated user (or a single property of it) from the HTTP request.
 */
export const CurrentUser = createParamDecorator(
  (property: keyof AuthenticatedUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;
    if (!user) return undefined;
    return property ? user[property] : user;
  },
);

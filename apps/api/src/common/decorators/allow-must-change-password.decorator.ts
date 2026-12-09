import { SetMetadata } from '@nestjs/common';

export const ALLOW_MUST_CHANGE_PASSWORD_KEY = 'allowMustChangePassword';

/**
 * Allows authenticated users with `mustChangePassword = true` to access this route
 * (e.g. `/auth/me`, `/auth/change-password`, `/auth/logout`, `/auth/logout-all`).
 */
export const AllowMustChangePassword = () => SetMetadata(ALLOW_MUST_CHANGE_PASSWORD_KEY, true);

import { SetMetadata } from '@nestjs/common';

export const REQUIRE_SUPER_ADMIN_KEY = 'requireSuperAdmin';

/**
 * Restricts a controller or route handler strictly to Platform Super Admins (`ROLE-05` / `PERM-ACC-03`).
 */
export const RequireSuperAdmin = () => SetMetadata(REQUIRE_SUPER_ADMIN_KEY, true);

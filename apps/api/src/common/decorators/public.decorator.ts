import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marks a route or controller as publicly accessible (skips Layer 1 JWT + ActiveUser guards).
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

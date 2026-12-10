/**
 * 4.5-Layer NestJS Guard Architecture (CR-001 + DEC-SEC-006 + SRS v1.1.0 §8.3)
 *
 * Layer 1:   JwtAuthGuard + ActiveUserGuard (JWT 15m + users.is_active check)
 * Layer 2:   EventSlugGuard + EventLifecycleGuard + TenantPrismaService RLS context
 * Layer 3:   EventRoleGuard (event_memberships + Super Admin Break-Glass audit)
 * Layer 4:   SportScopeGuard / TeamScopeGuard (sport_id or team_id scope)
 * Layer 4.5: ObjectTenantGuard in Service/Repository (resource.event_id === req.event.id)
 */
export { JwtAuthGuard } from './jwt-auth.guard';
export { ActiveUserGuard } from './active-user.guard';
export { SuperAdminGuard } from './super-admin.guard';

export const GUARD_LAYERS = {
  LAYER_1_AUTH: ['JwtAuthGuard', 'ActiveUserGuard'],
  LAYER_2_TENANT: ['EventSlugGuard', 'EventLifecycleGuard'],
  LAYER_3_ROLE: ['EventRoleGuard'],
  LAYER_4_SCOPE: ['SportScopeGuard', 'TeamScopeGuard'],
  LAYER_4_5_OBJECT: ['ObjectTenantGuard'],
} as const;

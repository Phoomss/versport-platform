/**
 * Role Definitions (SRS v1.1.0 §8.1 — ROLE-01..05)
 */
export const ROLES = {
  PUBLIC: 'public', // ROLE-01
  SCOREKEEPER: 'scorekeeper', // ROLE-02
  TEAM_MANAGER: 'team_manager', // ROLE-03
  EVENT_ADMIN: 'event_admin', // ROLE-04
  SUPER_ADMIN: 'super_admin', // ROLE-05
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/**
 * Event-level membership roles stored in `event_memberships.role`
 */
export const EVENT_ROLES = {
  EVENT_ADMIN: 'event_admin',
  TEAM_MANAGER: 'team_manager',
  SCOREKEEPER: 'scorekeeper',
} as const;

export type EventRole = (typeof EVENT_ROLES)[keyof typeof EVENT_ROLES];

/**
 * Fine-grained Permissions (SRS v1.1.0 §8.2 — 23 PERM-* entries)
 */
export const PERMISSIONS = {
  // Platform / Self (5)
  PERM_EVT_01: 'PERM-EVT-01',
  PERM_PLT_01: 'PERM-PLT-01',
  PERM_ACC_03: 'PERM-ACC-03',
  PERM_ACC_01: 'PERM-ACC-01',
  PERM_AUD_01: 'PERM-AUD-01',
  // Event-level (12)
  PERM_PUB_01: 'PERM-PUB-01',
  PERM_EVT_02: 'PERM-EVT-02',
  PERM_CMS_01: 'PERM-CMS-01',
  PERM_TEAM_01: 'PERM-TEAM-01',
  PERM_ATH_02: 'PERM-ATH-02',
  PERM_EID_01: 'PERM-EID-01',
  PERM_SCH_01: 'PERM-SCH-01',
  PERM_OBS_01: 'PERM-OBS-01',
  PERM_MAT_03: 'PERM-MAT-03',
  PERM_DSP_02: 'PERM-DSP-02',
  PERM_PLC_01: 'PERM-PLC-01',
  PERM_ACC_02: 'PERM-ACC-02',
  // Resource-level (6)
  PERM_ATH_01: 'PERM-ATH-01',
  PERM_MAT_01: 'PERM-MAT-01',
  PERM_MAT_02: 'PERM-MAT-02',
  PERM_DSP_01: 'PERM-DSP-01',
  PERM_CRT_01: 'PERM-CRT-01',
  PERM_CRT_02: 'PERM-CRT-02',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

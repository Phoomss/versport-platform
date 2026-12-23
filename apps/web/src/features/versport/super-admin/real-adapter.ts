import {
  adminAppointEventMemberApi,
  adminCloneEventApi,
  adminCreateEventApi,
  adminCreateUserApi,
  adminDeactivateEventMembershipApi,
  adminExportPlatformReportApi,
  adminGetEventApi,
  adminGetPlatformReportApi,
  adminListAuditLogsApi,
  adminListEventMembershipsApi,
  adminListEventsApi,
  adminListUsersApi,
  adminResendActivationApi,
  adminRevokeUserSessionsApi,
  adminSendPasswordResetApi,
  adminUnlockUserApi,
  adminUpdateEventMembershipApi,
  adminUpdateEventStatusApi,
  adminUpdateUserApi,
  adminUpdateUserStatusApi,
  type AdminEventDetailDto,
  type AdminEventSummaryDto,
  type AdminUserSummaryDto,
} from '../../../lib/api-super-admin';
import {
  tenantListSportsApi,
  tenantListTeamsApi,
  tenantUpdateSettingsApi,
} from '../../../lib/api-event-admin';
import { ApiError } from '../../../lib/api-http';
import { AuthError } from '../auth/contracts';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import {
  PlatformError,
  type CloneSummary,
  type Membership,
  type PlatformEvent,
  type PlatformSnapshot,
  type PlatformUser,
  type SuperAdminAdapter,
} from './contracts';
import { eventInput, userInput } from './validation';

const ZERO_COUNTS = { venues: 0, sports: 0, divisions: 0, teams: 0, matches: 0 };

function toPlatformEvent(
  dto: AdminEventSummaryDto | AdminEventDetailDto,
  counts = 'counts' in dto ? dto.counts : ZERO_COUNTS,
): PlatformEvent {
  return {
    id: dto.id,
    slug: dto.slug,
    institutionName: dto.institutionName,
    name: dto.name,
    teamLabel: dto.teamLabel,
    isPublic: dto.isPublic,
    startDate: dto.startDate,
    endDate: dto.endDate,
    status: dto.status,
    themeConfig: dto.themeConfig,
    clonedFromEventId: dto.clonedFromEventId,
    counts,
  };
}

function toPlatformUser(dto: AdminUserSummaryDto): PlatformUser {
  return {
    id: dto.id,
    username: dto.username,
    email: dto.email,
    fullName: dto.fullName,
    isSuperAdmin: dto.isSuperAdmin,
    isActive: dto.isActive,
    mustChangePassword: dto.mustChangePassword,
    passwordChangedAt: dto.passwordChangedAt,
    isLocked: dto.isLocked,
    lockedUntil: dto.lockedUntil,
    mfaEnabled: dto.mfaEnabled,
    lastLoginAt: dto.lastLoginAt,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

function mapPlatformError(error: unknown, fallback = 'ไม่สามารถดำเนินการได้ในขณะนี้'): PlatformError {
  if (error instanceof PlatformError) return error;
  if (error instanceof AuthError) {
    if (error.code === 'SESSION_EXPIRED') {
      return new PlatformError('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่');
    }
    return new PlatformError('คุณไม่มีสิทธิ์เปิดพื้นที่นี้');
  }
  if (!(error instanceof ApiError)) {
    return new PlatformError(fallback);
  }
  if (error.kind !== 'http') {
    return new PlatformError('ไม่สามารถเชื่อมต่อบริการได้ กรุณาลองใหม่อีกครั้ง');
  }
  const backend = error.failure.backend;
  const firstDetail = backend?.details?.[0];
  const field = firstDetail?.field;
  const code = backend?.code;
  const status = error.status;

  if (status === 401) {
    return new PlatformError('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่');
  }
  if (status === 403 || code === 'FORBIDDEN' || code === 'TENANT_ACCESS_DENIED') {
    return new PlatformError('คุณไม่มีสิทธิ์ดำเนินการนี้');
  }
  if (status === 404) {
    return new PlatformError(backend?.message || 'ไม่พบข้อมูลที่ร้องขอ', field);
  }
  if (status === 409 || code === 'CONFLICT_DUPLICATE' || code === 'INVALID_STATE_TRANSITION') {
    const msg = backend?.message ?? '';
    if (/slug/i.test(msg)) return new PlatformError('Slug นี้ถูกใช้งานแล้ว', 'slug');
    if (/username/i.test(msg)) return new PlatformError('ชื่อผู้ใช้นี้ถูกใช้งานแล้ว', 'username');
    if (/email/i.test(msg)) return new PlatformError('อีเมลนี้ถูกใช้งานแล้ว', 'email');
    if (/membership|already/i.test(msg) && !/activat/i.test(msg)) {
      return new PlatformError('บัญชีนี้มีสิทธิ์ในงานที่เลือกอยู่แล้ว', 'eventId');
    }
    if (/already activat/i.test(msg)) {
      return new PlatformError('บัญชีนี้เปิดใช้งานเรียบร้อยแล้ว');
    }
    if (/last.*super\s*admin/i.test(msg)) {
      return new PlatformError('ไม่สามารถปลดสิทธิ์หรือระงับ Super Admin คนสุดท้ายของระบบได้');
    }
    if (/suspend.*self|own account/i.test(msg)) {
      return new PlatformError('ไม่สามารถระงับบัญชีที่กำลังใช้งานอยู่ของตนเองได้');
    }
    if (/inactive/i.test(msg)) {
      return new PlatformError('บัญชีนี้ยังไม่ได้เปิดใช้งานหรือถูกระงับอยู่');
    }
    return new PlatformError(msg || 'ข้อมูลขัดแย้งกับสถานะปัจจุบัน', field);
  }
  if (status === 422 || code === 'VALIDATION_FAILED') {
    return new PlatformError(firstDetail?.message || backend?.message || 'ตรวจสอบข้อมูลที่กรอก', field);
  }
  if (status === 429) {
    return new PlatformError('ส่งคำขอถี่เกินไป กรุณารอสักครู่แล้วลองใหม่');
  }
  return new PlatformError(backend?.message || fallback, field);
}

async function fetchAllPages<T>(
  fetchPage: (page: number) => Promise<{ items: T[]; totalPages: number }>,
): Promise<T[]> {
  const first = await fetchPage(1);
  const items = [...first.items];
  const totalPages = Math.min(first.totalPages, 20);
  for (let page = 2; page <= totalPages; page += 1) {
    const next = await fetchPage(page);
    items.push(...next.items);
  }
  return items;
}

export function createRealSuperAdminAdapter(request: AuthorizedRequestFn): SuperAdminAdapter {
  const cloneSummaries: Record<string, CloneSummary> = {};

  return {
    async read(): Promise<PlatformSnapshot> {
      try {
        const [eventSummaries, userSummaries] = await Promise.all([
          fetchAllPages(async (page) => {
            const res = await request((token) => adminListEventsApi(token, { page, limit: 100 }));
            return { items: res.items, totalPages: res.pagination.totalPages };
          }),
          fetchAllPages(async (page) => {
            const res = await request((token) => adminListUsersApi(token, { page, limit: 100 }));
            return { items: res.items, totalPages: res.meta.totalPages };
          }),
        ]);

        const [eventDetails, eventMembershipsList] = await Promise.all([
          Promise.all(
            eventSummaries.map((item) =>
              request((token) => adminGetEventApi(token, item.id)).catch(() =>
                toPlatformEvent(item),
              ),
            ),
          ),
          Promise.all(
            eventSummaries.map((item) =>
              fetchAllPages(async (page) => {
                const res = await request((token) =>
                  adminListEventMembershipsApi(token, item.id, { page, limit: 100 }),
                );
                return { items: res.items, totalPages: res.meta.totalPages };
              }).catch(() => []),
            ),
          ),
        ]);

        const events: PlatformEvent[] = eventDetails.map((detail) =>
          'createdAt' in detail ? toPlatformEvent(detail) : detail,
        );

        const membershipsByUser = new Map<string, Membership[]>();
        for (const list of eventMembershipsList) {
          for (const item of list) {
            const existing = membershipsByUser.get(item.userId) ?? [];
            existing.push({
              membershipId: item.id,
              eventId: item.eventId,
              role: item.role,
              isActive: item.isActive,
              teamId: item.teamId,
              teamName: item.team?.name ?? null,
              assignedSports: item.assignedSports.map((s) => ({
                sportId: s.sportId,
                sportName: s.sportName,
              })),
            });
            membershipsByUser.set(item.userId, existing);
          }
        }

        const users = userSummaries.map((user) => ({
          ...toPlatformUser(user),
          memberships: membershipsByUser.get(user.id) ?? [],
        }));

        return {
          events,
          users,
          cloneSummaries: { ...cloneSummaries },
        };
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถโหลดข้อมูลแพลตฟอร์มได้');
      }
    },

    async createEvent(input) {
      const parsed = eventInput.safeParse(input);
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        throw new PlatformError(issue?.message ?? 'ตรวจสอบข้อมูลงาน', issue?.path[0]?.toString());
      }
      try {
        const created = await request((token) =>
          adminCreateEventApi(token, {
            ...parsed.data,
            ...(input.description !== undefined ? { description: input.description } : {}),
          }),
        );
        return toPlatformEvent(created);
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถสร้างงานกีฬาได้');
      }
    },

    async cloneEvent(eventId, input) {
      const parsed = eventInput.safeParse(input);
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        throw new PlatformError(issue?.message ?? 'ตรวจสอบข้อมูลงาน', issue?.path[0]?.toString());
      }
      try {
        const result = await request((token) =>
          adminCloneEventApi(token, eventId, {
            ...parsed.data,
            includeVenues: input.includeVenues,
            includeSportsAndDivisions: input.includeSportsAndDivisions,
            includeTheme: input.includeTheme,
          }),
        );
        cloneSummaries[result.event.id] = result.clonedSummary;
        return {
          event: toPlatformEvent(result.event, {
            venues: result.clonedSummary.venuesCopied,
            sports: result.clonedSummary.sportsCopied,
            divisions: result.clonedSummary.divisionsCopied,
            teams: 0,
            matches: 0,
          }),
          clonedSummary: result.clonedSummary,
        };
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถโคลนงานกีฬาได้');
      }
    },

    async updateEventStatus(eventId, input) {
      try {
        const updated = await request((token) => adminUpdateEventStatusApi(token, eventId, input));
        return toPlatformEvent(updated);
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถเปลี่ยนสถานะงานกีฬาได้');
      }
    },

    async updateEventVisibility(slug, isPublic) {
      try {
        const updated = await request((token) =>
          tenantUpdateSettingsApi(token, slug, { isPublic }),
        );
        return { id: updated.id, status: updated.status, isPublic: updated.isPublic };
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถบันทึกการมองเห็นของงานกีฬาได้');
      }
    },

    async createUser(input) {
      const parsed = userInput.safeParse(input);
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        throw new PlatformError(
          issue?.message ?? 'ตรวจสอบข้อมูลบัญชี',
          issue?.path[0]?.toString(),
        );
      }
      if (input.password !== undefined && input.password !== '') {
        if (input.password.trim().length < 10) {
          throw new PlatformError('รหัสผ่านเริ่มต้นต้องมีอย่างน้อย 10 ตัวอักษร', 'password');
        }
        if (input.password.length > 128) {
          throw new PlatformError('รหัสผ่านเริ่มต้นต้องไม่เกิน 128 ตัวอักษร', 'password');
        }
      }
      try {
        const result = await request((token) =>
          adminCreateUserApi(token, {
            ...parsed.data,
            ...(input.isSuperAdmin !== undefined ? { isSuperAdmin: input.isSuperAdmin } : {}),
            ...(input.password
              ? {
                  password: input.password,
                  isActive: input.isActive ?? true,
                  mustChangePassword: input.mustChangePassword ?? true,
                }
              : {}),
          }),
        );
        return {
          user: toPlatformUser(result.user),
          activationEmailQueued: result.activationEmailQueued,
        };
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถสร้างบัญชีผู้ใช้ได้');
      }
    },

    async updateUserStatus(userId, input) {
      try {
        const result = await request((token) => adminUpdateUserStatusApi(token, userId, input));
        return toPlatformUser(result.user);
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถเปลี่ยนสถานะบัญชีได้');
      }
    },

    async listMembershipScope(slug, kind) {
      try {
        return await fetchAllPages(async (page) => {
          const result =
            kind === 'teams'
              ? await request((token) => tenantListTeamsApi(token, slug, { page, limit: 100 }))
              : await request((token) =>
                  tenantListSportsApi(token, slug, { page, limit: 100, includeInactive: false }),
                );
          return {
            items: result.items.map(({ id, name }) => ({ id, name })),
            totalPages: result.pagination.totalPages,
          };
        });
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถโหลดทีมและชนิดกีฬาของงานนี้ได้');
      }
    },

    async appointMember(eventId, input) {
      try {
        await request((token) => adminAppointEventMemberApi(token, eventId, input));
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถแต่งตั้งสมาชิกในงานกีฬาได้');
      }
    },

    async simulateActivation() {
      throw new PlatformError('ไม่รองรับการจำลองเปิดใช้งานในโหมดเชื่อมต่อระบบจริง');
    },

    async resendActivation(userId) {
      try {
        const res = await request((token) => adminResendActivationApi(token, userId));
        return { expiresIn: res.expiresIn };
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถส่งอีเมลเปิดใช้งานอีกครั้งได้');
      }
    },

    async unlockUser(userId) {
      try {
        const user = await request((token) => adminUnlockUserApi(token, userId));
        return toPlatformUser(user);
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถปลดล็อกบัญชีได้');
      }
    },

    async sendPasswordReset(userId) {
      try {
        const res = await request((token) => adminSendPasswordResetApi(token, userId));
        return { expiresIn: res.expiresIn };
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถส่งลิงก์รีเซ็ตรหัสผ่านได้');
      }
    },

    async revokeSessions(userId) {
      try {
        const res = await request((token) => adminRevokeUserSessionsApi(token, userId));
        return { revokedSessions: res.revokedSessions };
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถเพิกถอนเซสชันได้');
      }
    },

    async deactivateMembership(eventId, membershipId) {
      try {
        await request((token) => adminDeactivateEventMembershipApi(token, eventId, membershipId));
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถปิดใช้งานสิทธิ์สมาชิกได้');
      }
    },

    async updateUser(userId, input) {
      try {
        const updated = await request((token) => adminUpdateUserApi(token, userId, input));
        return toPlatformUser(updated);
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถแก้ไขข้อมูลบัญชีผู้ใช้ได้');
      }
    },

    async updateMembership(eventId, membershipId, input) {
      try {
        await request((token) =>
          adminUpdateEventMembershipApi(token, eventId, membershipId, input),
        );
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถแก้ไขสิทธิ์สมาชิกในงานกีฬาได้');
      }
    },

    async getOverviewReport(query) {
      try {
        return await request((token) => adminGetPlatformReportApi(token, query));
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถโหลดรายงานภาพรวมแพลตฟอร์มได้');
      }
    },

    async exportOverviewReport(input) {
      try {
        return await request((token) => adminExportPlatformReportApi(token, input));
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถส่งออกรายงานแพลตฟอร์มได้');
      }
    },

    async listAuditLogs(query) {
      try {
        return await request((token) => adminListAuditLogsApi(token, query));
      } catch (error) {
        throw mapPlatformError(error, 'ไม่สามารถโหลดบันทึกเหตุการณ์ระบบได้');
      }
    },
  };
}

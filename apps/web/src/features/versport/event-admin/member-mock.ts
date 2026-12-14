import { z } from 'zod';
import { AdapterError, type SetupRecords } from '../contracts';
import type { MemberAccount, MembersAdapter, MemberRole } from './member-contracts';

type Member = SetupRecords['members'];
type MemberScope = {
  members: Member[];
  teams: SetupRecords['teams'][];
  sports: SetupRecords['sports'][];
};
type AccountKey = 'id' | 'username' | 'email';

const id = z.string().min(1);
const role = z.enum(['event_admin', 'scorekeeper', 'team_manager']);
const username = z
  .string()
  .trim()
  .min(3)
  .max(64)
  .regex(/^[a-zA-Z0-9._-]+$/);
const email = z
  .string()
  .trim()
  .email()
  .max(255)
  .transform((value) => value.toLowerCase());
const lookupSchema = z.union([z.object({ email }).strict(), z.object({ username }).strict()]);
const newUser = z.object({ username, email, fullName: z.string().trim().min(1).max(255) }).strict();
const createSchema = z
  .object({
    userId: id.optional(),
    createUser: newUser.optional(),
    role,
    teamId: id.nullish(),
    sportIds: z.array(id).max(50).optional(),
  })
  .strict()
  .refine(({ userId, createUser }) => Boolean(userId) !== Boolean(createUser));
const updateSchema = z
  .object({
    role: role.optional(),
    teamId: id.nullish(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.values(data).some((value) => value !== undefined));
const assignmentSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('assign'), sportIds: z.array(id).min(1).max(50) }).strict(),
  z.object({ kind: z.literal('replace'), sportIds: z.array(id).max(50) }).strict(),
  z.object({ kind: z.literal('revoke'), sportId: id }).strict(),
]);

function decode<T>(schema: z.ZodType<T, z.ZodTypeDef, unknown>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new AdapterError('VALIDATION', 'ตรวจสอบข้อมูลสมาชิกและกรอกช่องที่จำเป็น');
  return parsed.data;
}

function teamFor(scope: MemberScope, nextRole: MemberRole, teamId?: string | null) {
  if (nextRole === 'event_admin') throw new AdapterError('FORBIDDEN', 'แต่งตั้งผู้ดูแลงานไม่ได้');
  if (nextRole === 'team_manager' && !teamId)
    throw new AdapterError('VALIDATION', 'เลือกทีมสำหรับผู้จัดการทีม');
  if (nextRole !== 'team_manager' && teamId)
    throw new AdapterError('VALIDATION', 'กำหนดทีมได้เฉพาะผู้จัดการทีม');
  if (teamId && !scope.teams.some(({ id }) => id === teamId))
    throw new AdapterError('NOT_FOUND', 'ไม่พบทีมในงานนี้');
  return teamId ?? undefined;
}

function assertSports(scope: MemberScope, sportIds: string[]) {
  if (sportIds.some((sportId) => !scope.sports.some(({ id }) => id === sportId)))
    throw new AdapterError('NOT_FOUND', 'ไม่พบชนิดกีฬาในงานนี้');
}

function assertUnique(
  scope: MemberScope,
  userId: string,
  role: MemberRole,
  teamId?: string,
  exceptId?: string,
) {
  if (
    scope.members.some(
      (member) =>
        member.id !== exceptId &&
        member.userId === userId &&
        member.role === role &&
        (role !== 'team_manager' || member.teamId === teamId),
    )
  )
    throw new AdapterError('CONFLICT', 'บัญชีนี้มีสมาชิกบทบาทและทีมเดียวกันในงานแล้ว');
}

export function createMemberMock({
  scopeFor,
  findAccount,
  actor,
  invalidateIfCurrent,
}: {
  scopeFor: (slug: string) => MemberScope;
  findAccount: (value: string, by: AccountKey) => MemberAccount | undefined;
  actor: () => string;
  invalidateIfCurrent: (username: string) => void;
}): MembersAdapter {
  const lookups = new Map<string, { count: number; until: number }>();

  function mutableMember(scope: MemberScope, id: string) {
    const member = scope.members.find((row) => row.id === id);
    if (!member) throw new AdapterError('NOT_FOUND', 'ไม่พบสมาชิกในงานนี้');
    if (
      member.role === 'event_admin' ||
      member.protected ||
      findAccount(member.userId, 'id')?.isSuperAdmin
    )
      throw new AdapterError('FORBIDDEN', 'สมาชิกนี้ได้รับการป้องกัน');
    return member;
  }

  return {
    async lookupMember(slug, identifier) {
      const scope = scopeFor(slug);
      const input = decode(lookupSchema, identifier);
      const key = `${slug}:${actor()}`;
      const now = Date.now();
      const previous = lookups.get(key);
      const window =
        previous && previous.until > now ? previous : { count: 0, until: now + 15 * 60_000 };
      lookups.set(key, window);
      if (++window.count > 20)
        throw new AdapterError('RATE_LIMITED', 'ค้นหาบัญชีบ่อยเกินไป โปรดลองใหม่ภายหลัง (จำลอง)');
      const account =
        'email' in input
          ? findAccount(input.email, 'email')
          : findAccount(input.username, 'username');
      if (!account) return null;
      const { isSuperAdmin, ...summary } = account;
      return {
        ...summary,
        canLink: !isSuperAdmin,
        existingMembershipsInEvent: scope.members
          .filter((row) => row.userId === account.id)
          .map((row) => ({ membershipId: row.id, role: row.role, isActive: row.active })),
      };
    },
    async createMember(slug, command) {
      const scope = scopeFor(slug);
      const input = decode(createSchema, command);
      const teamId = teamFor(scope, input.role, input.teamId);
      const sportIds = [...new Set(input.sportIds ?? [])];
      if (sportIds.length && input.role !== 'scorekeeper')
        throw new AdapterError('VALIDATION', 'มอบหมายกีฬาได้เฉพาะผู้บันทึกคะแนน');
      assertSports(scope, sportIds);
      const pending = input.createUser;
      if (
        pending &&
        (findAccount(pending.email, 'email') || findAccount(pending.username, 'username'))
      )
        throw new AdapterError('CONFLICT', 'บัญชีนี้มีอยู่แล้ว ให้ค้นหาและเชื่อมบัญชีเดิม');
      const account = pending
        ? { ...pending, id: crypto.randomUUID(), isSuperAdmin: false }
        : findAccount(input.userId ?? '', 'id');
      if (!account) throw new AdapterError('NOT_FOUND', 'ไม่พบบัญชีผู้ใช้');
      if (account.isSuperAdmin) throw new AdapterError('FORBIDDEN', 'บัญชีผู้ดูแลแพลตฟอร์มได้รับการป้องกัน');
      assertUnique(scope, account.id, input.role, teamId);
      scope.members.push({
        id: crypto.randomUUID(),
        userId: account.id,
        username: account.username,
        email: account.email,
        name: account.fullName,
        active: true,
        role: input.role,
        teamId,
        sportIds,
        invited: Boolean(pending),
      });
      invalidateIfCurrent(account.username);
      return {
        invitation: !pending
          ? 'none'
          : pending.email.endsWith('@delivery-failure.example.test')
            ? 'failed'
            : 'simulated',
      };
    },
    async updateMember(slug, id, command) {
      const scope = scopeFor(slug);
      const member = mutableMember(scope, id);
      const input = decode(updateSchema, command);
      const nextRole = input.role ?? member.role;
      const teamId = teamFor(
        scope,
        nextRole,
        input.teamId === undefined && nextRole === 'team_manager' ? member.teamId : input.teamId,
      );
      assertUnique(scope, member.userId, nextRole, teamId, member.id);
      Object.assign(member, {
        role: nextRole,
        teamId,
        active: input.isActive ?? member.active,
        sportIds: nextRole === 'scorekeeper' ? member.sportIds : [],
      });
      invalidateIfCurrent(member.username);
    },
    async changeMemberSports(slug, id, command) {
      const scope = scopeFor(slug);
      const member = mutableMember(scope, id);
      if (member.role !== 'scorekeeper')
        throw new AdapterError('VALIDATION', 'มอบหมายกีฬาได้เฉพาะผู้บันทึกคะแนน');
      const input = decode(assignmentSchema, command);
      if (input.kind === 'revoke') {
        if (!member.sportIds.includes(input.sportId))
          throw new AdapterError('NOT_FOUND', 'ไม่พบกีฬาที่มอบหมาย');
        member.sportIds = member.sportIds.filter((id) => id !== input.sportId);
      } else {
        const ids = [...new Set(input.sportIds)];
        assertSports(scope, ids);
        if (input.kind === 'assign' && ids.some((id) => member.sportIds.includes(id)))
          throw new AdapterError('CONFLICT', 'กีฬานี้ได้รับมอบหมายแล้ว');
        member.sportIds = input.kind === 'replace' ? ids : [...member.sportIds, ...ids];
      }
      invalidateIfCurrent(member.username);
    },
  };
}

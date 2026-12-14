import type { SessionStore } from '../auth/session';
import {
  PlatformError,
  type CloneSummary,
  type CreateEventInput,
  type EventStatus,
  type PlatformEvent,
  type PlatformSnapshot,
  type PlatformUser,
  type SuperAdminAdapter,
} from './contracts';
import { eventInput, userInput } from './validation';

const institutionName = 'มหาวิทยาลัยราชภัฏนครปฐม';
const pendingUserId = '20000000-0000-4000-8000-000000000002';
const institutionEvent = (
  key: number,
  name: string,
  slug: string,
  status: EventStatus,
): PlatformEvent => ({
  id: `10000000-0000-4000-8000-00000000000${key}`,
  name,
  slug,
  status,
  institutionName,
  teamLabel: 'คณะ',
  isPublic: status !== 'draft',
  startDate: null,
  endDate: null,
  clonedFromEventId: null,
  themeConfig: { preset: 'Athletic', mode: 'light' },
  counts: { venues: 3, sports: 5, divisions: 7, teams: 12, matches: 28 },
});

const pendingActivation = (user: PlatformUser) =>
  !user.isActive && user.mustChangePassword && user.passwordChangedAt === null;

export function accountStatus(user: PlatformUser) {
  if (user.isActive) return 'Active';
  return pendingActivation(user) ? 'Pending' : 'Suspended';
}

export const eventTransitions: Record<EventStatus, readonly EventStatus[]> = {
  draft: ['active', 'archived'],
  active: ['archived'],
  archived: [],
};

function seed(actor: string): PlatformSnapshot {
  const events = [
    institutionEvent(1, 'NPRU Sport Games', 'npru-games', 'active'),
    institutionEvent(2, 'NPRU Games 2570', 'npru-2570', 'draft'),
    institutionEvent(3, 'NPRU Games 2568', 'npru-2568', 'archived'),
  ] as const;
  const accounts = [
    ['admin.demo', 'ผู้ดูแลงานตัวอย่าง'],
    ['official.demo', 'เจ้าหน้าที่ตัวอย่าง'],
    [actor, 'ผู้ดูแลแพลตฟอร์ม'],
  ] as const;
  const users = accounts.map(([username, fullName], index) => ({
    id: index === 1 ? pendingUserId : `20000000-0000-4000-8000-00000000000${index + 1}`,
    username,
    email: `${username}@example.test`,
    fullName,
    isSuperAdmin: index === 2,
    isActive: index !== 1,
    mustChangePassword: index === 1,
    passwordChangedAt: index === 1 ? null : '2026-01-01T00:00:00.000Z',
    memberships:
      index === 0
        ? [
            {
              membershipId: '30000000-0000-4000-8000-000000000001',
              eventId: events[0].id,
              role: 'event_admin' as const,
              isActive: true,
            },
            {
              membershipId: '30000000-0000-4000-8000-000000000002',
              eventId: events[1].id,
              role: 'event_admin' as const,
              isActive: true,
            },
            {
              membershipId: '30000000-0000-4000-8000-000000000003',
              eventId: events[2].id,
              role: 'scorekeeper' as const,
              isActive: false,
            },
          ]
        : [],
  }));
  return { events: [...events], users, cloneSummaries: {} };
}

export function findPlatformFixture(value: string, by: 'id' | 'username' | 'email') {
  return seed('platform-admin').users.find((account) => account[by] === value);
}

export function createSuperAdminMock(session: SessionStore): SuperAdminAdapter {
  let snapshot: PlatformSnapshot | undefined;
  const activationExpiry = new Map<string, number>();
  let epoch = session.getSnapshot().epoch;
  session.subscribe(() => {
    const next = session.getSnapshot().epoch;
    if (next === epoch) return;
    epoch = next;
    snapshot = undefined;
    activationExpiry.clear();
  });

  async function transaction<T>(operation: (data: PlatformSnapshot) => T): Promise<T> {
    const started = epoch;
    // Yield to simulate a response and recheck the session before publishing any change.
    await new Promise<void>((resolve) => setTimeout(resolve, 80));
    const actor = session.current();
    if (
      started !== epoch ||
      !actor ||
      actor.mustChangePassword ||
      !actor.workspaces.some(({ audience, slug }) => audience === 'super-admin' && slug === '')
    ) {
      throw new PlatformError('คุณไม่มีสิทธิ์เปิดพื้นที่นี้');
    }
    if (!snapshot) {
      snapshot = seed(actor.username ?? actor.email);
      activationExpiry.set(pendingUserId, Date.now() + 86_400_000);
    }
    return structuredClone(operation(snapshot));
  }

  function findEvent(data: PlatformSnapshot, id: string) {
    const event = data.events.find((item) => item.id === id);
    if (!event) throw new PlatformError('ไม่พบงานกีฬา', 'eventId');
    return event;
  }

  function findUser(data: PlatformSnapshot, id: string) {
    const user = data.users.find((item) => item.id === id);
    if (!user) throw new PlatformError('ไม่พบบัญชีผู้ใช้');
    return user;
  }

  function addMembership(user: PlatformSnapshot['users'][number], eventId: string) {
    user.memberships.push({
      membershipId: crypto.randomUUID(),
      eventId,
      role: 'event_admin',
      isActive: true,
    });
  }

  function addEvent(
    data: PlatformSnapshot,
    input: CreateEventInput,
    clone?: {
      source: PlatformEvent;
      summary: CloneSummary;
    },
  ) {
    const parsed = eventInput.safeParse(input);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new PlatformError(issue?.message ?? 'ตรวจสอบข้อมูลงาน', issue?.path[0]?.toString());
    }
    const { initialEventAdminUserId, ...values } = parsed.data;
    if (data.events.some((event) => event.slug === values.slug)) {
      throw new PlatformError('Slug นี้ถูกใช้งานแล้ว', 'slug');
    }
    const admin = initialEventAdminUserId ? findUser(data, initialEventAdminUserId) : undefined;
    if (admin && !admin.isActive)
      throw new PlatformError('เลือกบัญชีที่เปิดใช้งานแล้ว', 'initialEventAdminUserId');
    const event: PlatformEvent = {
      ...values,
      id: crypto.randomUUID(),
      status: 'draft',
      clonedFromEventId: clone?.source.id ?? null,
      themeConfig: clone?.summary.themeCopied ? structuredClone(clone.source.themeConfig) : null,
      counts: {
        venues: clone?.summary.venuesCopied ?? 0,
        sports: clone?.summary.sportsCopied ?? 0,
        divisions: clone?.summary.divisionsCopied ?? 0,
        teams: 0,
        matches: 0,
      },
    };
    if (admin) addMembership(admin, event.id);
    data.events.unshift(event);
    if (clone) data.cloneSummaries[event.id] = clone.summary;
    return event;
  }

  return {
    read: () => transaction((data) => data),
    createEvent: (input) => transaction((data) => addEvent(data, input)),
    cloneEvent: (id, input) =>
      transaction((data) => {
        const source = findEvent(data, id);
        const clonedSummary = {
          sourceEventId: id,
          venuesCopied: input.includeVenues ? source.counts.venues : 0,
          sportsCopied: input.includeSportsAndDivisions ? source.counts.sports : 0,
          divisionsCopied: input.includeSportsAndDivisions ? source.counts.divisions : 0,
          themeCopied: input.includeTheme,
        };
        return { event: addEvent(data, input, { source, summary: clonedSummary }), clonedSummary };
      }),
    updateEventStatus: (id, { status }) =>
      transaction((data) => {
        const event = findEvent(data, id);
        if (!eventTransitions[event.status].includes(status))
          throw new PlatformError('ไม่สามารถเปลี่ยนสถานะงานนี้ได้');
        event.status = status;
        return event;
      }),
    createUser: (input) =>
      transaction((data) => {
        const parsed = userInput.safeParse(input);
        if (!parsed.success) {
          const issue = parsed.error.issues[0];
          throw new PlatformError(issue?.message ?? 'ตรวจสอบข้อมูลบัญชี', issue?.path[0]?.toString());
        }
        const { sendActivationEmail, ...values } = parsed.data;
        if (data.users.some((user) => user.username === values.username)) {
          throw new PlatformError('ชื่อผู้ใช้นี้ถูกใช้งานแล้ว', 'username');
        }
        if (data.users.some((user) => user.email === values.email)) {
          throw new PlatformError('อีเมลนี้ถูกใช้งานแล้ว', 'email');
        }
        const user = {
          ...values,
          id: crypto.randomUUID(),
          isSuperAdmin: false,
          isActive: false,
          mustChangePassword: true,
          passwordChangedAt: null,
        };
        data.users.unshift({ ...user, memberships: [] });
        if (sendActivationEmail) activationExpiry.set(user.id, Date.now() + 86_400_000);
        return { user, activationEmailQueued: sendActivationEmail };
      }),
    simulateActivation: (id) =>
      transaction((data) => {
        const user = findUser(data, id);
        if (!pendingActivation(user) || (activationExpiry.get(id) ?? 0) <= Date.now()) {
          throw new PlatformError('คำขอเปิดใช้งานหมดอายุหรือถูกใช้งานแล้ว');
        }
        activationExpiry.delete(id);
        user.mustChangePassword = false;
        user.isActive = true;
        user.passwordChangedAt = new Date().toISOString();
      }),
    updateUserStatus: (id, { isActive }) =>
      transaction((data) => {
        const user = findUser(data, id);
        if (
          user.username === session.current()?.username ||
          pendingActivation(user) ||
          user.isActive === isActive
        ) {
          throw new PlatformError('ไม่สามารถเปลี่ยนสถานะบัญชีนี้ได้');
        }
        user.isActive = isActive;
        return user;
      }),
    appointMember: (eventId, { userId, role }) =>
      transaction((data) => {
        const event = findEvent(data, eventId);
        const user = findUser(data, userId);
        if (event.status === 'archived')
          throw new PlatformError('งานที่เก็บถาวรเปิดให้อ่านอย่างเดียว', 'eventId');
        if (user.memberships.some((member) => member.eventId === eventId && member.role === role)) {
          throw new PlatformError('บัญชีนี้มีสิทธิ์ Event Admin ในงานที่เลือกแล้ว', 'eventId');
        }
        addMembership(user, eventId);
      }),
  };
}

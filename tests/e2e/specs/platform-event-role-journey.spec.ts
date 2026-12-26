import { expect, test } from '@playwright/test';

const eventId = '10000000-0000-4000-8000-000000000021';
const userId = '10000000-0000-4000-8000-000000000010';
const time = '2026-12-23T10:00:00Z';
const slug = 'roles-demo';
const targetId = '10000000-0000-4000-8000-000000000011';
const sportId = '10000000-0000-4000-8000-000000000040';
const teamId = '10000000-0000-4000-8000-000000000060';
const membershipId = '10000000-0000-4000-8000-000000000030';

test('Super Admin assigns scoped event roles and changes a membership to Team Manager', async ({
  page,
}) => {
  const event = {
    id: eventId,
    slug,
    institutionName: 'Demo University',
    name: 'Role Demo Games',
    description: null,
    teamLabel: 'ทีม',
    logoUrl: null,
    heroBannerUrl: null,
    faviconUrl: null,
    themeConfig: null,
    status: 'active',
    isPublic: false,
    startDate: null,
    endDate: null,
    timezone: 'Asia/Bangkok',
    registrationOpenAt: null,
    registrationCloseAt: null,
    approvedBy: null,
    approvedAt: null,
    clonedFromEventId: null,
    createdAt: time,
    updatedAt: time,
  };
  const target = {
    id: targetId,
    username: 'official',
    email: 'official@example.test',
    fullName: 'Competition Official',
    isSuperAdmin: false,
    isActive: true,
    mfaEnabled: false,
    mustChangePassword: false,
    isLocked: false,
    lockedUntil: null,
    lastLoginAt: time,
    passwordChangedAt: time,
    createdAt: time,
    updatedAt: time,
  };
  const team = {
    id: teamId,
    eventId,
    name: 'Blue Team',
    shortName: null,
    colorHex: null,
    logoUrl: null,
    createdAt: time,
    updatedAt: time,
  };
  const sport = {
    id: sportId,
    eventId,
    name: 'Football',
    slug: 'football',
    sportCategory: 'team',
    iconUrl: null,
    coverImage: null,
    description: null,
    rulesContent: null,
    rulebookUrl: null,
    defaultVenueId: null,
    contactInfo: null,
    minAthletesPerTeam: null,
    maxAthletesPerTeam: null,
    defaultMatchDurationMin: 60,
    isActive: true,
    createdAt: time,
    updatedAt: time,
  };
  function membership(role: 'scorekeeper' | 'team_manager') {
    return {
      id: membershipId,
      userId: targetId,
      eventId,
      role,
      isActive: true,
      createdAt: time,
      updatedAt: time,
      user: target,
      teamId: role === 'team_manager' ? teamId : null,
      team: role === 'team_manager' ? team : null,
      assignedSports:
        role === 'scorekeeper'
          ? [
              {
                assignmentId: sportId,
                sportId,
                sportName: sport.name,
                sportSlug: sport.slug,
                assignedAt: time,
              },
            ]
          : [],
    };
  }
  let assignment: ReturnType<typeof membership> | undefined;
  const writes: unknown[] = [];
  const pagination = { page: 1, limit: 100, total: 1, totalPages: 1 };
  const membershipsPath = `/admin/events/${eventId}/memberships`;

  await page.route('**/api/v1/**', (route) => {
    const path = new URL(route.request().url()).pathname.replace('/api/v1', '');
    const send = (json: unknown) => route.fulfill({ json });
    if (path === '/auth/login')
      return send({
        mfaRequired: false,
        accessToken: 'fixture-token',
        tokenType: 'Bearer',
        expiresIn: 900,
        csrfToken: 'fixture-csrf-token-1234567890',
        user: {
          id: userId,
          username: 'platform-admin',
          email: 'platform-admin@example.test',
          fullName: 'Platform Admin',
          isSuperAdmin: true,
          isActive: true,
          mfaEnabled: false,
          mustChangePassword: false,
          lastLoginAt: time,
          passwordChangedAt: time,
        },
      });
    if (path === '/users/me/memberships') return send({ items: [] });
    if (path === '/admin/events') return send({ items: [event], pagination });
    if (path === '/admin/users') return send({ items: [target], meta: pagination });
    if (path === `/admin/events/${eventId}`)
      return send({
        ...event,
        counts: { teams: 1, sports: 1, divisions: 0, venues: 0, matches: 0 },
      });
    if (path === `/e/${slug}/sports`) return send({ items: [sport], pagination });
    if (path === `/e/${slug}/teams`) return send({ items: [team], pagination });
    if (path === membershipsPath && route.request().method() === 'GET')
      return send({ items: assignment ? [assignment] : [], meta: pagination });
    if (path === membershipsPath && route.request().method() === 'POST') {
      writes.push(route.request().postDataJSON());
      assignment = membership('scorekeeper');
      return send({ membership: assignment, userCreated: false, activationEmailQueued: false });
    }
    if (path === `${membershipsPath}/${membershipId}` && route.request().method() === 'PATCH') {
      writes.push(route.request().postDataJSON());
      assignment = membership('team_manager');
      return send(assignment);
    }
    throw new Error(`Unexpected request: ${path}`);
  });

  await page.goto('/login?returnTo=%2Fsuper-admin%2Faccounts');
  const login = page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true });
  await expect(login).toBeEnabled();
  await page.getByLabel('บัญชีผู้ใช้').fill('platform-admin');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('test-password');
  await login.click();

  await page.getByRole('button', { name: 'กำหนดบทบาทในงาน', exact: true }).click();
  await page.getByLabel('บัญชีผู้ใช้', { exact: true }).selectOption(targetId);
  await page.getByLabel('งานกีฬา', { exact: true }).selectOption(eventId);
  const confirm = page.getByRole('button', { name: 'ยืนยันการแต่งตั้ง' });
  await expect(confirm).toBeDisabled();
  await page.getByLabel('บทบาทในงาน').selectOption('team_manager');
  await expect(
    page.getByLabel('ทีมที่รับผิดชอบ').getByRole('option', { name: 'Blue Team' }),
  ).toHaveCount(1);
  await page.getByLabel('ทีมที่รับผิดชอบ').selectOption(teamId);
  await page.getByLabel('บทบาทในงาน').selectOption('scorekeeper');
  await expect(page.getByLabel('ทีมที่รับผิดชอบ')).toHaveCount(0);
  await page.getByRole('checkbox', { name: 'Football' }).check();
  await confirm.click();
  await expect(page.getByText('แต่งตั้ง Scorekeeper แล้ว')).toBeVisible();
  expect(writes).toEqual([{ userId: targetId, role: 'scorekeeper', sportIds: [sportId] }]);

  await page.getByRole('button', { name: 'แก้ไขสิทธิ์', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'แก้ไขสิทธิ์สมาชิกในงานกีฬา' });
  await dialog.getByLabel('บทบาทในงาน').selectOption('team_manager');
  await dialog.getByLabel('ทีมที่รับผิดชอบ').selectOption(teamId);
  await dialog.getByRole('button', { name: 'บันทึกสิทธิ์', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText('Role Demo Games · Team Manager')).toBeVisible();
  expect(writes[1]).toEqual({ role: 'team_manager', teamId, isActive: true });
});

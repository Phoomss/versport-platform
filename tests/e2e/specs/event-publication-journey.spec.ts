import { expect, test } from '@playwright/test';

const eventId = '10000000-0000-4000-8000-000000000021';
const userId = '10000000-0000-4000-8000-000000000010';
const time = '2026-12-23T10:00:00Z';
const slug = 'publication-demo';

test('Super Admin prepares a private event, then approves public access explicitly', async ({
  page,
}) => {
  const event = {
    id: eventId,
    slug,
    institutionName: 'Demo University',
    name: 'Event Publication Demo',
    description: null,
    teamLabel: 'ทีม',
    logoUrl: null,
    heroBannerUrl: null,
    faviconUrl: null,
    themeConfig: null,
    status: 'pending',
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
  const counts = { venues: 2, sports: 3, divisions: 5, teams: 8, matches: 12 };
  const pagination = { page: 1, limit: 100, total: 1, totalPages: 1 };
  const writes: unknown[] = [];

  await page.route('**/api/v1/**', async (route) => {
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
    if (path === '/admin/users' || path === `/admin/events/${eventId}/memberships`)
      return send({ items: [], meta: { ...pagination, total: 0, totalPages: 0 } });
    if (path === `/admin/events/${eventId}`) return send({ ...event, counts });
    if (path === `/e/${slug}/settings` || path === `/admin/events/${eventId}/status`) {
      expect(route.request().method()).toBe('PATCH');
      const command = route.request().postDataJSON();
      writes.push(command);
      if (path.endsWith('/settings')) event.isPublic = command.isPublic;
      else event.status = command.status;
      return send(event);
    }
    throw new Error(`Unexpected request: ${path}`);
  });

  const detail = `/super-admin/events/${eventId}`;
  await page.goto('/login?returnTo=' + encodeURIComponent(detail));
  const login = page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true });
  await expect(login).toBeEnabled();
  await page.getByLabel('บัญชีผู้ใช้').fill('platform-admin');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('test-password');
  await login.click();
  await expect(page).toHaveURL(detail);
  await expect(page.getByText('ผู้ชมยังเข้าชมไม่ได้')).toBeVisible();

  const prepare = page.getByRole('button', { name: 'เตรียมเผยแพร่งานกีฬา', exact: true });
  await prepare.click();
  await expect(page.getByRole('dialog')).toContainText('เมื่ออนุมัติเปิดใช้งานแล้ว');
  await page.keyboard.press('Escape');
  await expect(prepare).toBeFocused();
  expect(writes).toEqual([]);

  await prepare.click();
  await page.getByRole('button', { name: 'ยืนยันเตรียมเผยแพร่งานกีฬา', exact: true }).click();
  const approve = page.getByRole('button', { name: 'อนุมัติและเผยแพร่งานกีฬา', exact: true });
  await expect(approve).toBeVisible();
  await expect(page.getByRole('link', { name: 'เปิดหน้าสาธารณะ' })).toHaveCount(0);
  expect(writes).toEqual([{ isPublic: true }]);

  await approve.click();
  await expect(page.getByRole('dialog')).toContainText('เข้าชมหน้าสาธารณะ');
  await page.getByRole('button', { name: 'ยืนยันอนุมัติและเผยแพร่งานกีฬา', exact: true }).click();
  await expect(page.getByText('เผยแพร่แล้ว', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'เปิดหน้าสาธารณะ' })).toHaveAttribute(
    'href',
    `/e/${slug}`,
  );
  expect(writes).toEqual([{ isPublic: true }, { status: 'active' }]);

  await page.getByRole('button', { name: 'เปลี่ยนเป็นงานภายใน', exact: true }).click();
  await page.getByRole('button', { name: 'ยืนยันเปลี่ยนเป็นงานภายใน', exact: true }).click();
  await expect(page.getByRole('link', { name: 'เปิดหน้าสาธารณะ' })).toHaveCount(0);
  await page.getByRole('button', { name: 'เผยแพร่งานกีฬา', exact: true }).click();
  await page.getByRole('button', { name: 'ยืนยันเผยแพร่งานกีฬา', exact: true }).click();
  await expect(page.getByRole('link', { name: 'เปิดหน้าสาธารณะ' })).toBeVisible();
  expect(writes.slice(2)).toEqual([{ isPublic: false }, { isPublic: true }]);
});

import { expect, test } from '@playwright/test';

// The local API acceptance script leaves a private event with one official football match.
const slug = process.env.PRIVATE_COMPETITION_SLUG;
const password = process.env.SEED_STAFF_PASSWORD;
const baseURL = process.env.PRIVATE_COMPETITION_WEB_URL;
test.skip(!slug || !password || !baseURL, 'Requires the disposable private-competition fixture');
test.use({ baseURL, trace: 'off' });

for (const role of ['scorekeeper', 'teammanager']) {
  test(`private competition for ${role} uses authenticated reads after login and reload`, async ({
    page,
  }) => {
    const route = role === 'scorekeeper' ? 'scorekeeper' : 'team-manager';
    const workspace = `/e/${slug}/${route}`;
    const anonymous = await page.request.get(`/api/v1/public/e/${slug}/matches`);
    expect(anonymous.status()).toBe(404);
    const publicReads: string[] = [];
    page.on('request', (req) => {
      const path = new URL(req.url()).pathname;
      if (path.startsWith(`/api/v1/public/e/${slug}`)) publicReads.push(path);
    });
    await page.goto('/login?returnTo=' + encodeURIComponent(workspace));
    await page.getByLabel('บัญชีผู้ใช้').fill(role);
    await page.getByLabel('รหัสผ่าน', { exact: true }).fill(password!);
    await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
    await expect(page).toHaveURL(workspace);
    const assigned = page.getByRole('heading', {
      name: role === 'scorekeeper' ? 'แมตช์ที่ได้รับมอบหมาย' : 'Blue',
      exact: true,
    });
    await expect(assigned).toBeVisible();
    await page.reload();
    await expect(assigned).toBeVisible();
    await expect(page.getByRole('main')).not.toContainText('basketball');
    if (role === 'scorekeeper') {
      await page.getByRole('button', { name: /^ตรวจแล้ว/ }).click();
      const matches = page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' });
      await expect(matches).toContainText('football');
      await matches.getByRole('link').click();
      await expect(page.getByRole('region', { name: 'สถานะการตรวจผล' })).toContainText(
        'ประกาศผลทางการ',
      );
    } else {
      await expect(page.getByRole('region', { name: 'กีฬาและรุ่นที่เข้าร่วม' })).toContainText('football');
      await expect(page.getByRole('heading', { name: 'ตารางคะแนนของทีม' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'ดูหน้าสาธารณะ' })).toHaveCount(0);
      await page.getByRole('button', { name: 'ดูการแข่งขันของทีม', exact: true }).click();
      const results = page.getByRole('region', { name: 'ผลการแข่งขันของทีม' });
      await expect(results).toContainText('Red');
      await expect(results).toContainText('2 : 1');
      await expect(results).not.toContainText('Green');
      await page.goto(workspace);
      await page.getByRole('button', { name: 'จัดการทีม', exact: true }).first().click();
      const tasks = page.getByRole('group', { name: 'งานผู้จัดการทีม' });
      await tasks.getByRole('button', { name: /^รายชื่อตามรุ่น/ }).click();
      await expect(page.getByRole('group', { name: 'เลือกรายการสมัคร' })).toContainText('football');
      await expect(page.getByRole('heading', { name: 'บัญชีรายชื่อผู้ลงแข่งขัน' })).toBeVisible();
    }
    expect(publicReads).toEqual([]);
  });
}

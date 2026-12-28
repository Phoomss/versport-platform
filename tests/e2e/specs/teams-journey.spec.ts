import { expect, test } from '@playwright/test';
import { auditAccessiblePage } from '../support/accessibility';
import { validateTeam } from '../../../apps/web/src/features/versport/team-entry-config';
import { validateDemoFile } from '../../../apps/web/src/features/versport/event-admin/assets';

test('Teams journey filters entries, prefills registration, and protects unsaved edits', async ({
  page,
}, info) => {
  await page.goto('/login?returnTo=%2Fe%2Fnpru-games%2Fmanage%2Fteams');
  await expect(page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true })).toBeEnabled();
  await page.getByLabel('บัญชีผู้ใช้').fill('event-admin');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(/\/manage\/teams$/, { timeout: 15000 });
  await expect(page.getByRole('group', { name: 'ภาพรวมทีมและรายการสมัคร' })).toBeVisible();
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const firstTeam = page.locator('#teams .vs-management-record').first();
  const name = await firstTeam.locator('strong').textContent();
  await firstTeam.getByRole('button', { name: 'ดูรายการสมัคร' }).click();
  const selected = await page.getByLabel('กรองตามคณะ', { exact: true }).inputValue();
  expect(selected).not.toBe('');
  for (const row of await page.locator('#entries .vs-management-record').all())
    await expect(row).toContainText(name!);
  await page.getByRole('button', { name: 'เพิ่มรายการสมัคร', exact: true }).click();
  await expect(page.getByLabel('คณะ', { exact: true })).toHaveValue(selected);
  await expect(page.getByRole('button', { name: 'เพิ่มคณะ', exact: true })).toBeHidden();
  await page.getByLabel('ชื่อกลุ่ม', { exact: true }).fill('Unsubmitted group');
  await page.getByRole('button', { name: 'กลับรายการ', exact: true }).click();
  const discard = page.getByRole('dialog', { name: 'ยังไม่ได้บันทึกรายการสมัคร' });
  await expect(discard).toBeVisible();
  await discard.getByRole('button', { name: 'แก้ไขต่อ' }).click();
  await expect(page.getByLabel('ชื่อกลุ่ม', { exact: true })).toHaveValue('Unsubmitted group');
  await page.getByRole('button', { name: 'กลับรายการ', exact: true }).click();
  await discard.getByRole('button', { name: 'ทิ้งการแก้ไข' }).click();
  await page.getByLabel('กรองสถานะรายการสมัคร').selectOption('disqualified');
  await expect(page.getByText('ไม่พบรายการสมัครตามตัวกรอง', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรองรายการสมัคร' }).click();
  await expect(page.getByLabel('กรองตามคณะ', { exact: true })).toHaveValue('');
  await expect(page.locator('#entries .vs-management-record').first()).toBeVisible();
  expect((await auditAccessiblePage(page)).violations).toEqual([]);
  await page.screenshot({
    path: info.outputPath('teams-registration-journey.png'),
    fullPage: true,
    scale: 'css',
  });
  await page.getByRole('button', { name: 'เพิ่มคณะ', exact: true }).click();
  const color = page.getByLabel('สีทีม', { exact: true });
  const picker = page.getByLabel('เลือกสีทีม', { exact: true });
  for (const width of [360, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const groupBounds = await color.locator('..').boundingBox();
    const pickerBounds = await picker.boundingBox();
    expect(pickerBounds!.x + pickerBounds!.width).toBeLessThanOrEqual(
      groupBounds!.x + groupBounds!.width + 1,
    );
    expect((await color.boundingBox())!.width).toBeGreaterThanOrEqual(100);
  }
  await color.fill('#ABCDEF');
  await expect(picker).toHaveValue('#abcdef');
  expect((await auditAccessiblePage(page)).violations).toEqual([]);
  await page.screenshot({ path: info.outputPath('team-form.png'), scale: 'css' });
});

test('Team logo validation accepts the service 2 MiB boundary and rejects larger uploads', async () => {
  const bytes = Buffer.alloc(2 * 1024 * 1024);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(bytes);
  const file = new File([bytes], 'team.png', { type: 'image/png' });
  await expect(validateDemoFile(file, ['image/png'], 2 * 1024 * 1024)).resolves.toBeUndefined();
  const input = {
    id: 'team-logo-limit',
    name: 'Team',
    abbreviation: '',
    color: '',
    logoUrl: 'data:image/png;base64,' + bytes.toString('base64'),
  };
  expect(validateTeam(input).logoUrl).toBe(input.logoUrl);
  const stored = 'http://localhost:9000/versport-public/teams/logos/team.webp';
  expect(validateTeam({ ...input, logoUrl: stored }).logoUrl).toBe(stored);
  expect(() => validateTeam({ ...input, logoUrl: 'javascript:alert(1)' })).toThrow();
  const facultyLogo = '/logoBranchFaculty/Science%20and%20Technology.jpg';
  expect(validateTeam({ ...input, logoUrl: facultyLogo }, 'mock').logoUrl).toBe(facultyLogo);
  expect(() => validateTeam({ ...input, logoUrl: facultyLogo }, 'real')).toThrow();
  expect(() =>
    validateTeam({ ...input, logoUrl: '/logoBranchFaculty/../image.png' }, 'mock'),
  ).toThrow();
  await expect(
    validateDemoFile(
      new File([bytes, new Uint8Array([0])], 'large.png', { type: 'image/png' }),
      ['image/png'],
      2 * 1024 * 1024,
    ),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
});

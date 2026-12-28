import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { matchId } from '../support/scorekeeper-fixtures';
import { setupScorekeeperService as service } from '../support/scorekeeper-browser-service';

test.use({ baseURL: process.env.SCOREKEEPER_REAL_BASE_URL ?? 'http://localhost:3101' });
const workspace = '/e/versport-demo/scorekeeper';

for (const ranking of ['points', 'time'] as const) {
  test(`Scorekeeper saves partial ${ranking} and reviews all participants before submitting a ranked round`, async ({
    page,
  }) => {
    const transport = await service(page, 'normal', { ranking });
    const search = page.getByLabel('ค้นหาแมตช์ ทีม หรือสนาม');
    await search.fill('ทีมเขียว');
    const list = page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' });
    await expect(list).toContainText('รอบจัดอันดับ · 3 รายการ');
    await list.getByRole('link').click();
    const scores = page.getByRole('spinbutton');
    await expect(scores).toHaveCount(3);
    await scores.nth(0).fill('12.345');
    await scores.nth(1).fill('12.4');
    await page.getByRole('button', { name: 'บันทึกคะแนนชั่วคราว', exact: true }).click();
    await expect(page.getByText('บันทึกคะแนนชั่วคราวแล้ว', { exact: true })).toBeVisible();
    await expect(scores.nth(0)).toHaveValue('12.345');
    await expect(scores.nth(2)).toHaveValue('');
    const submit = page.getByRole('button', { name: 'ส่งผลจบแมตช์', exact: true });
    await submit.click();
    await expect(page.getByText('กรอกผลของผู้เข้าแข่งขันทุกคนก่อนส่งผล')).toBeVisible();
    expect(transport.writes).toHaveLength(1);
    await scores.nth(2).fill('11.001');
    await submit.click();
    const dialog = page.getByRole('dialog', { name: 'ตรวจทานก่อนส่งผล' });
    await expect(dialog.getByRole('row', { name: /ทีมเขียว/ })).toContainText('11.001');
    await dialog.getByRole('button', { name: 'ยืนยันส่งผล', exact: true }).click();
    await expect(page.getByRole('region', { name: 'ผลที่ส่งแล้ว' })).toContainText('ทีมเขียว');
    expect(
      transport.writes.map(({ body }) => body.entries.map(({ scoreNumeric }) => scoreNumeric)),
    ).toEqual([
      [12.345, 12.4],
      [12.345, 12.4, 11.001],
    ]);
    expect(transport.unexpected).toEqual([]);
    await page.getByRole('link', { name: 'เลือกแมตช์ถัดไป', exact: true }).click();
    await expect(page.getByRole('button', { name: /^รอบันทึก/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(search).toHaveValue('');
  });
}

test('real Scorekeeper route reads assigned matches, saves, reviews, submits and returns to the list', async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const transport = await service(page);
  await expect(page.getByText('ข้อมูลตัวอย่าง', { exact: false })).toHaveCount(0);
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await page.screenshot({ path: testInfo.outputPath('scorekeeper-list.png'), fullPage: true });
  await page
    .getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' })
    .getByRole('link', { name: new RegExp(`เปิดแมตช์ ${matchId}`) })
    .click();
  const scores = page.getByRole('spinbutton');
  await scores.first().fill('2');
  await scores.last().fill('1');
  await page.getByRole('button', { name: 'บันทึกคะแนนชั่วคราว', exact: true }).click();
  await expect(page.getByText('บันทึกคะแนนชั่วคราวแล้ว', { exact: true })).toBeVisible();
  await expect(page.getByLabel('คะแนนล่าสุด')).toHaveText('คะแนนล่าสุด 2 : 1');
  await page.screenshot({ path: testInfo.outputPath('scorekeeper-entry.png'), fullPage: true });
  await page.getByRole('button', { name: 'ส่งผลจบแมตช์', exact: true }).click();
  const review = page.getByRole('dialog', { name: 'ตรวจทานก่อนส่งผล' });
  await expect(review).toContainText('ทีมแดง');
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await review.getByRole('button', { name: 'ยืนยันส่งผล', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'ส่งผลแล้ว', exact: true })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'ส่งผลการแข่งขันเรียบร้อย' })).toBeVisible();
  await expect(page.getByRole('spinbutton')).toHaveCount(0);
  expect(transport.writes.map(({ method, body }) => [method, body.version])).toEqual([
    ['PATCH', 3],
    ['POST', 4],
  ]);
  expect(transport.unexpected).toEqual([]);
  expect(new Set(transport.writes.map(({ body }) => body.client_request_id)).size).toBe(2);
  await page.screenshot({ path: testInfo.outputPath('scorekeeper-submitted.png'), fullPage: true });
  await page.getByRole('link', { name: 'เลือกแมตช์ถัดไป', exact: true }).click();
  await expect(page).toHaveURL(workspace);
  await page.getByRole('button', { name: /^รอตรวจผล/ }).click();
  await expect(page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' })).toContainText(
    'ส่งผลแล้ว',
  );
});

test('real Scorekeeper hides unassigned match details and returns to assigned work', async ({
  page,
}) => {
  const transport = await service(page, 'unassigned');
  await page.getByRole('link', { name: 'ไปบันทึกแมตช์นี้', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'ยังเปิดแมตช์ไม่ได้' })).toBeVisible();
  await expect(page.getByText('ไม่พบแมตช์ในกีฬาที่ได้รับมอบหมาย')).toBeVisible();
  await expect(page.getByRole('spinbutton')).toHaveCount(0);
  await expect(page.getByText('ทีมแดง', { exact: false })).toHaveCount(0);
  await page.getByRole('link', { name: 'กลับแมตช์ที่ได้รับมอบหมาย', exact: true }).click();
  await expect(page).toHaveURL(workspace);
  expect(transport.writes).toHaveLength(0);
  expect(transport.unexpected).toEqual([]);
});

test('real Scorekeeper displays legacy set totals as read-only', async ({ page }) => {
  const transport = await service(page, 'legacy-sets');
  await page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' }).getByRole('link').click();
  await expect(
    page.getByRole('heading', { name: 'ผลและรายละเอียดแมตช์', exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel('คะแนนล่าสุด')).toHaveText('คะแนนล่าสุด 2 : 1');
  await expect(page.getByText('ผลเดิมมีเพียงจำนวนเซตที่ชนะ', { exact: false })).toBeVisible();
  await expect(page.getByRole('spinbutton')).toHaveCount(0);
  expect(transport.writes).toHaveLength(0);
});

test('real Scorekeeper cancels logout without losing an unsaved draft', async ({ page }) => {
  const transport = await service(page);
  await page.getByRole('link', { name: 'ไปบันทึกแมตช์นี้', exact: true }).click();
  await page.getByRole('spinbutton').first().fill('3');
  const menu = page.getByRole('button', { name: 'เปิดเมนูผู้บันทึกคะแนน' });
  const mobile = await menu.isVisible();
  if (mobile) await menu.click();
  await page.getByRole('button', { name: 'ออกจากระบบ', exact: true }).click();
  const warning = page.getByRole('dialog', { name: 'ออกจากหน้าบันทึกคะแนน?' });
  await expect(warning).toContainText('คะแนนร่าง');
  await warning.getByRole('button', { name: 'อยู่หน้านี้ต่อ' }).click();
  if (mobile) {
    const drawer = page.getByRole('dialog', { name: 'เมนูผู้บันทึกคะแนน' });
    await drawer.getByRole('button', { name: 'ปิด', exact: true }).click();
  }
  await expect(page).toHaveURL(`${workspace}/matches/${matchId}`);
  await expect(page.getByRole('spinbutton').first()).toHaveValue('3');
  expect(transport.writes).toHaveLength(0);
  expect(transport.unexpected).toEqual([]);
});

test('real Scorekeeper preserves draft on 409 and lets staff compare before using server scores', async ({
  page,
}) => {
  test.setTimeout(60_000);
  const transport = await service(page, 'conflict');
  await page.getByRole('link', { name: 'ไปบันทึกแมตช์นี้', exact: true }).click();
  await page.getByRole('spinbutton').first().fill('2');
  await page.getByRole('spinbutton').last().fill('1');
  await page.getByRole('button', { name: 'บันทึกคะแนนชั่วคราว', exact: true }).click();
  await expect(page.getByText('ข้อมูลแมตช์เปลี่ยนระหว่างบันทึก', { exact: false })).toBeVisible();
  await expect(page.getByRole('spinbutton').first()).toHaveValue('2');
  await page.getByRole('button', { name: 'ตรวจสอบคะแนนล่าสุด', exact: true }).click();
  await expect(page.getByLabel('คะแนนล่าสุด')).toHaveText('คะแนนล่าสุด 4 : 2');
  await expect(page.getByRole('spinbutton').first()).toHaveValue('2');
  await expect(page.getByRole('region', { name: 'คะแนนระบบสำหรับเปรียบเทียบ' })).toContainText('4');
  await expect(page.getByRole('region', { name: 'คะแนนร่างสำหรับเปรียบเทียบ' })).toContainText('2');
  await page.getByRole('button', { name: 'ทิ้งร่างและใช้คะแนนล่าสุด' }).click();
  await expect(page.getByRole('spinbutton').first()).toHaveValue('4');
  expect(transport.writes).toHaveLength(1);
  expect(transport.unexpected).toEqual([]);
});

test('Scorekeeper keeps sport, search and task filters when returning from a match', async ({
  page,
}) => {
  await service(page);
  await page.getByLabel('ค้นหาแมตช์ ทีม หรือสนาม').fill('ทีมแดง');
  await page.getByRole('button', { name: /^รอบันทึก/ }).click();
  await page.getByRole('button', { name: /^ฟุตบอล\s*1 แมตช์/ }).click();
  await page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' }).getByRole('link').click();
  await page.getByRole('link', { name: 'กลับแมตช์ที่ได้รับมอบหมาย', exact: true }).click();
  await expect(page).toHaveURL(workspace);
  await expect(page.getByLabel('ค้นหาแมตช์ ทีม หรือสนาม')).toHaveValue('ทีมแดง');
  await expect(page.getByRole('button', { name: /^รอบันทึก/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('button', { name: /^ฟุตบอล\s*1 แมตช์/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('Scorekeeper shows all set periods on a submitted result without score controls', async ({
  page,
}) => {
  const transport = await service(page, 'full-sets');
  await page.getByRole('button', { name: /^รอตรวจผล/ }).click();
  await page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' }).getByRole('link').click();
  const result = page.getByRole('region', { name: 'ผลที่ส่งแล้ว' });
  await expect(result.getByRole('table', { name: 'คะแนนแต่ละเซต' })).toBeVisible();
  await expect(result.getByRole('row')).toHaveCount(4);
  await expect(result.getByRole('row').nth(2)).toContainText('18');
  await expect(page.getByRole('region', { name: 'สถานะการตรวจผล' })).toContainText('รอตรวจรับรอง');
  await expect(page.getByRole('spinbutton')).toHaveCount(0);
  expect(transport.writes).toHaveLength(0);
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
});

test('Scorekeeper opens verified work from the completed view and sees the official status', async ({
  page,
}) => {
  const transport = await service(page, 'official');
  await page.getByRole('button', { name: /^ตรวจแล้ว/ }).click();
  await page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' }).getByRole('link').click();
  await expect(
    page.getByRole('heading', { name: 'ผลและรายละเอียดแมตช์', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'สถานะการตรวจผล' }).locator('[aria-current="step"]'),
  ).toContainText('ประกาศผลทางการ');
  await expect(page.getByRole('spinbutton')).toHaveCount(0);
  expect(transport.writes).toHaveLength(0);
});

test('real Scorekeeper reconciles a lost mutation response without replaying it', async ({
  page,
}) => {
  test.setTimeout(60_000);
  const transport = await service(page, 'lost');
  await page.getByRole('link', { name: 'ไปบันทึกแมตช์นี้', exact: true }).click();
  await page.getByRole('spinbutton').first().fill('2');
  await page.getByRole('spinbutton').last().fill('1');
  await page.getByRole('button', { name: 'บันทึกคะแนนชั่วคราว', exact: true }).click();
  await expect(page.getByRole('button', { name: 'ตรวจสอบคะแนนล่าสุด', exact: true })).toBeVisible();
  expect(transport.writes).toHaveLength(1);
  await page.getByRole('button', { name: 'ตรวจสอบคะแนนล่าสุด', exact: true }).click();
  await expect(page.getByText('คะแนนล่าสุดตรงกับร่างแล้ว')).toBeVisible();
  await expect(page.getByRole('button', { name: 'บันทึกคะแนนชั่วคราว', exact: true })).toBeEnabled();
  expect(transport.writes).toHaveLength(1);
  expect(transport.unexpected).toEqual([]);
});

for (const mode of ['normal', 'lost', 'conflict'] as const) {
  test(`offline scores preserve FIFO and require review of uncertain writes (${mode})`, async ({
    page,
    context,
  }) => {
    const transport = await service(page, mode);
    const batches: { action: string; version: number; clientRequestId: string }[][] = [];
    page.on('request', (req) => {
      if (req.url().endsWith('/score/sync-batch')) batches.push(req.postDataJSON().operations);
    });
    await page.getByRole('link', { name: 'ไปบันทึกแมตช์นี้', exact: true }).click();
    const scores = page.getByRole('spinbutton');
    await scores.first().fill('3');
    await scores.last().fill('1');
    await context.setOffline(true);
    await page.getByRole('button', { name: 'บันทึกคะแนนออฟไลน์' }).click();
    await expect(page.getByText(/รอซิงค์ 1 รายการ/)).toBeVisible();
    if (mode === 'normal') {
      await scores.first().fill('5');
      await page.getByRole('button', { name: 'ส่งผลจบแมตช์' }).click();
      await page.getByRole('button', { name: 'ยืนยันเก็บผลเพื่อส่งเมื่อออนไลน์' }).click();
      await expect(page.getByText(/รอซิงค์ 2 รายการ/)).toBeVisible();
    }
    expect(batches).toHaveLength(0);
    await context.setOffline(false);
    if (mode === 'normal') {
      await expect(page.getByRole('heading', { name: 'ส่งผลการแข่งขันเรียบร้อย' })).toBeVisible();
      expect(batches[0]!.map((op) => [op.version, op.action])).toEqual([
        [3, 'update_score'],
        [4, 'submit'],
      ]);
      expect(new Set(batches[0]!.map((op) => op.clientRequestId)).size).toBe(2);
      await expect(page.getByLabel('คะแนนล่าสุด')).toContainText('5 : 1');
    } else if (mode === 'lost') {
      await page.getByRole('button', { name: 'ตรวจสอบคะแนนล่าสุด' }).click();
      await expect(page.getByText('คะแนนล่าสุดตรงกับร่างแล้ว')).toBeVisible();
    } else {
      await page.getByRole('button', { name: 'ทิ้งร่างและใช้คะแนนล่าสุด' }).click();
      await expect(scores.first()).toHaveValue('0');
    }
    expect(batches).toHaveLength(1);
    expect(transport.writes).toHaveLength(0);
    expect(transport.unexpected).toEqual([]);
  });
}

test('stored scores survive page closure and only the original membership can resume', async ({
  page,
  context,
}) => {
  await service(page);
  await page.getByRole('link', { name: 'ไปบันทึกแมตช์นี้', exact: true }).click();
  const scores = page.getByRole('spinbutton');
  await scores.first().fill('9');
  await scores.last().fill('4');
  await context.setOffline(true);
  await page.getByRole('button', { name: 'บันทึกคะแนนออฟไลน์' }).click();
  await expect(page.getByText(/รอซิงค์ 1 รายการ/)).toBeVisible();
  await page.close();
  await context.setOffline(false);
  const other = await context.newPage();
  await service(other, 'normal', { membershipId: '10000000-0000-4000-8000-000000000078' });
  await other.getByRole('link', { name: 'ไปบันทึกแมตช์นี้', exact: true }).click();
  await expect(other.getByRole('spinbutton').first()).toBeEnabled();
  await expect(other.getByRole('spinbutton').first()).toHaveValue('0');
  await other.close();
  const original = await context.newPage();
  await service(original);
  await expect(original.getByText(/มีคะแนนรอซิงค์หรือตรวจสอบ/)).toBeVisible();
  await original.getByRole('link', { name: 'ไปบันทึกแมตช์นี้', exact: true }).click();
  await expect(original.getByText('ซิงค์คะแนนที่บันทึกออฟไลน์แล้ว')).toBeVisible();
  await expect(original.getByLabel('คะแนนล่าสุด')).toContainText('9 : 4');
});

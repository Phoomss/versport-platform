import { expect, test } from '@playwright/test';

test.skip(!process.env.PWA_REAL_BASE_URL, 'Requires a production real transport build');
test.use({ baseURL: process.env.PWA_REAL_BASE_URL });

test('installed worker renders a safe fallback offline without retaining private URLs', async ({
  page,
  context,
}) => {
  await page.goto('/verify/invalid');
  await expect(page.getByText(/ไม่พบเกียรติบัตร/)).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.goto('/obs/overlay/invalid');
  await context.setOffline(true);
  await page.goto('/e/qa-private/scorekeeper');
  await expect(page.getByRole('heading', { name: 'ขณะนี้ออฟไลน์' })).toBeVisible();
  const paths = await page.evaluate(async () =>
    (
      await Promise.all(
        (await caches.keys()).map(async (key) =>
          (await (await caches.open(key)).keys()).map((req) => new URL(req.url).pathname),
        ),
      )
    ).flat(),
  );
  expect(paths).toContain('/offline.html');
  expect(paths.filter((path) => /^\/(verify|api|obs|e)\//.test(path))).toEqual([]);
});

import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

export async function auditAccessiblePage(page: Page) {
  // Measure the final colors instead of a dialog's transitional opacity.
  await page.getByRole('dialog').evaluateAll(async (dialogs) => {
    await Promise.all(
      dialogs.flatMap((dialog) =>
        dialog
          .getAnimations({ subtree: true })
          .map((animation) => animation.finished.catch(() => {})),
      ),
    );
  });
  return new AxeBuilder({ page }).analyze();
}

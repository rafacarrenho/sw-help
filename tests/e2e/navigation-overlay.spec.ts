import { test, expect } from '@playwright/test';
import { seedEssentialPrivacyPreferences } from './helpers/privacy';

test('menu expandido sobrepõe a página sem mover o conteúdo', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  await seedEssentialPrivacyPreferences(page);
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/pt');
    const main = page.locator('main');
    const sidebar = page.locator('[data-sidebar]');
    const open =
      width <= 760
        ? page.getByRole('button', { name: 'Abrir menu', exact: true })
        : page.getByRole('button', {
            name: 'Expandir menu lateral',
            exact: true,
          });
    const before = await main.boundingBox();
    await open.click();
    await expect(sidebar).toHaveAttribute('aria-modal', 'true');
    if (width > 760) await expect(sidebar).toHaveCSS('width', '264px');
    await expect(page.locator('[data-sidebar-backdrop]')).toBeVisible();
    await expect(page.locator('.workspace')).toHaveAttribute('inert', '');
    await expect
      .poll(async () => {
        const after = await main.boundingBox();
        return (
          Math.abs(after!.x - before!.x) +
          Math.abs(after!.y - before!.y) +
          Math.abs(after!.width - before!.width) +
          Math.abs(after!.height - before!.height)
        );
      })
      .toBeLessThanOrEqual(1);
    for (let step = 0; step < 12; step++) {
      await page.keyboard.press('Tab');
      expect(
        await sidebar.evaluate((element) =>
          element.contains(document.activeElement),
        ),
      ).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(open).toBeFocused();
    await expect(page.locator('.workspace')).not.toHaveAttribute('inert', '');
    await open.click();
    await page
      .locator('[data-sidebar-backdrop]')
      .click({ position: { x: width - 30, y: 300 } });
    await expect(open).toBeFocused();
    await expect(page.locator('body')).not.toHaveClass(/mobile-nav-open/);
  }
});

import { test, expect } from '@playwright/test';
import { seedEssentialPrivacyPreferences } from './helpers/privacy';

test.beforeEach(async ({ page }) => {
  await seedEssentialPrivacyPreferences(page);
});

test('tablet mantém o rodapé dentro da tela em todos os idiomas', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  for (const width of [761, 768, 834, 900, 1000, 1024]) {
    await page.setViewportSize({ width, height: 1024 });
    for (const path of ['/', '/pt', '/es', '/fr', '/de']) {
      await page.goto(path);
      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
        )
        .toBeLessThanOrEqual(1);
      const footerLinks = await page
        .locator('.site-footer-links')
        .boundingBox();
      expect(footerLinks!.x + footerLinks!.width).toBeLessThanOrEqual(width);
    }
  }
});

test('home no tablet preserva espaço legível para o texto e a ação', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  for (const width of [761, 768, 834, 900]) {
    await page.setViewportSize({ width, height: 1024 });
    await page.goto('/pt');
    const copy = page.locator('.home-hero-copy');
    await expect
      .poll(async () => (await copy.boundingBox())!.width)
      .toBeGreaterThanOrEqual(280);
    const action = page.locator('.home-actions .button');
    await expect(action).toBeVisible();
    expect((await action.boundingBox())!.height).toBeLessThanOrEqual(55);
  }
});

test('tablet mantém barra de ícones ao mudar entre tablet e desktop', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('/pt');
  const sidebar = page.locator('[data-sidebar]');
  const toggle = page.getByRole('button', {
    name: 'Expandir menu lateral',
    exact: true,
  });
  await expect(sidebar).toHaveCSS('width', '80px');
  await toggle.click();
  await expect(page.locator('body')).toHaveClass(/mobile-nav-open/);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(sidebar).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('body')).not.toHaveClass(/mobile-nav-open/);
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(sidebar).toHaveCSS('width', '80px');
  await expect(toggle).toBeVisible();
});

import { test, expect } from '@playwright/test';
import { seedEssentialPrivacyPreferences } from './helpers/privacy';

test.beforeEach(async ({ page }) => {
  await seedEssentialPrivacyPreferences(page);
});

test('desktop alinha header, conteúdo principal e footer', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');

  await page.goto('/pt');
  const topbar = await page.locator('.topbar-inner').boundingBox();
  const mainContent = await page.locator('.portal-hero').boundingBox();
  const footer = await page.locator('.site-footer-main').boundingBox();

  expect(topbar).not.toBeNull();
  expect(mainContent).not.toBeNull();
  expect(footer).not.toBeNull();
  expect(Math.abs(topbar!.x - mainContent!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(topbar!.x - footer!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(topbar!.width - mainContent!.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(topbar!.width - footer!.width)).toBeLessThanOrEqual(1);
});

test('seletor de jogos continua acessível com a sidebar recolhida', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');

  await page.goto('/pt');

  const selector = page.locator('.sidebar [data-game-toggle]');
  await expect(selector).toBeVisible();
  await expect(selector).toHaveCSS('width', '48px');
  await selector.click();

  const menu = page.locator('.sidebar [data-game-menu]');
  await expect(menu).toBeVisible();
  const menuBox = await menu.boundingBox();
  expect(menuBox).not.toBeNull();
  expect(menuBox!.x).toBeGreaterThan(80);
  await expect(menu.locator('[data-game-link]')).toHaveAttribute(
    'href',
    '/pt/summoners-war',
  );
});

test('desktop inicia recolhido e retorna ao mesmo estado após navegar', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  await page.addInitScript(() => {
    localStorage.setItem('playerdojo:sidebar-collapsed', 'false');
  });
  await page.goto('/pt/summoners-war');
  const sidebar = page.locator('[data-sidebar]');
  await expect(sidebar).toHaveCSS('width', '80px');
  await expect(page.locator('.workspace')).toHaveCSS('margin-left', '80px');
  const catalogLink = page.getByRole('link', {
    name: 'Catálogo de Monstros',
    exact: true,
  });
  const tooltip = page.locator('[data-nav-tooltip]');
  await catalogLink.hover();
  await expect(tooltip).toHaveText('Catálogo de Monstros');
  await expect(tooltip).toHaveClass(/is-visible/);
  await catalogLink.focus();
  await expect(catalogLink).toHaveAttribute('aria-describedby', 'nav-tooltip');
  await page.getByRole('button', { name: 'Expandir menu lateral' }).click();
  await expect(sidebar).toHaveCSS('width', '264px');
  await catalogLink.click();
  await expect(page).toHaveURL(/\/pt\/summoners-war\/monstros$/);
  await expect(sidebar).toHaveCSS('width', '80px');
  await page.getByRole('button', { name: 'Expandir menu lateral' }).click();
  await page.reload();
  await expect(sidebar).toHaveCSS('width', '80px');
  await expect(page.locator('body')).not.toHaveClass(/mobile-nav-open/);
  expect(
    await page.evaluate(() =>
      localStorage.getItem('playerdojo:sidebar-collapsed'),
    ),
  ).toBe('false');
});

test('mobile abre como drawer e fecha por Escape e backdrop', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile');

  await page.addInitScript(() => {
    window.localStorage.setItem('sw-help:sidebar-collapsed', 'true');
    window.localStorage.setItem('playerdojo:sidebar-collapsed', 'false');
  });
  await page.goto('/pt');
  const sidebar = page.locator('[data-sidebar]');
  const openButton = page.getByRole('button', { name: 'Abrir menu' });
  const mobileBrand = page.locator('.mobile-brand');
  const backdrop = page.locator('[data-sidebar-backdrop]');

  await expect(sidebar).toHaveAttribute('aria-hidden', 'true');
  expect(
    await page.evaluate(() =>
      window.localStorage.getItem('playerdojo:sidebar-collapsed'),
    ),
  ).toBe('false');
  expect(
    await page.evaluate(() =>
      window.localStorage.getItem('sw-help:sidebar-collapsed'),
    ),
  ).toBe('true');
  await expect(page.locator('body')).not.toHaveClass(/mobile-nav-open/);
  const openButtonBox = await openButton.boundingBox();
  const mobileBrandBox = await mobileBrand.boundingBox();
  expect(openButtonBox).not.toBeNull();
  expect(mobileBrandBox).not.toBeNull();
  expect(openButtonBox!.x + openButtonBox!.width).toBeLessThan(
    mobileBrandBox!.x,
  );
  await openButton.click();
  await expect(sidebar).toHaveAttribute('aria-hidden', 'false');
  await expect(page.locator('body')).toHaveClass(/mobile-nav-open/);
  await expect(page.locator('[data-mobile-menu-close]')).toBeFocused();
  await expect(backdrop).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

  await page.keyboard.press('Escape');
  await expect(sidebar).toHaveAttribute('aria-hidden', 'true');
  await expect(openButton).toBeFocused();

  await openButton.click();
  await backdrop.click({ position: { x: 380, y: 100 } });
  await expect(sidebar).toHaveAttribute('aria-hidden', 'true');
  await expect(openButton).toBeFocused();
  expect(
    await page.evaluate(() =>
      localStorage.getItem('playerdojo:sidebar-collapsed'),
    ),
  ).toBe('false');
});

import { test, expect, type Page } from '@playwright/test';
import { seedEssentialPrivacyPreferences } from './helpers/privacy';

test.beforeEach(async ({ page }) => {
  await seedEssentialPrivacyPreferences(page);
});

const selectMonster = async (
  page: Page,
  slotIndex: number,
  search: string,
  monsterId: string,
) => {
  const slot = page.locator('[data-tuning-slot]').nth(slotIndex);
  const combobox = slot.locator('[data-tuning-search]');
  await combobox.fill(search);
  await page.locator(`#speed-tuning-option-${slotIndex}-${monsterId}`).click();
};

test('monta um time de Siege e calcula a SPD mínima com boost e buff', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/pt/summoners-war/spd-tuning');
  await expect(page).toHaveTitle(/Spd Tuning/);
  await expect(
    page.locator('.sidebar a[aria-label="Spd Tuning"]'),
  ).toHaveAttribute('aria-current', 'page');
  const contextLayout = await page
    .locator('[data-tuning-context]')
    .evaluate((element) => {
      const style = getComputedStyle(element);
      const bounds = element.getBoundingClientRect();
      return {
        background: style.backgroundColor,
        transform: style.transform,
        width: bounds.width,
        height: bounds.height,
      };
    });
  expect(contextLayout.background).toBe('rgba(0, 0, 0, 0)');
  expect(contextLayout.transform).toBe('none');
  expect(contextLayout.width).toBeGreaterThan(100);
  expect(contextLayout.height).toBeLessThan(30);
  await expect(page.getByLabel('Torre SPD')).toHaveValue('15');
  await expect(page.locator('[data-tuning-slot]:visible')).toHaveCount(3);
  await expect(page.getByText('SPD das runas', { exact: true })).toBeVisible();
  await expect(page.locator('[data-tuning-rune-speed]')).toHaveValue('');
  await expect(
    page
      .locator('[data-tuning-slot]:visible')
      .getByText('SPD adicional mínima', { exact: true }),
  ).toHaveCount(2);
  await expect(page.getByText(/\+verde|SPD verde/i)).toHaveCount(0);

  await selectMonster(page, 0, 'bernard', 'bernard-wind-1579');
  const firstSlot = page.locator('[data-tuning-slot]').nth(0);
  await expect(firstSlot.locator('[data-tuning-name]')).toHaveText('Bernard');
  await expect(firstSlot.locator('[data-tuning-boost]')).toBeVisible();
  await expect(firstSlot.locator('[data-tuning-boost-percent]')).toHaveValue(
    '30',
  );
  await expect(firstSlot.locator('[data-tuning-speed-buff]')).toBeVisible();
  await expect(firstSlot.locator('[data-tuning-boost-toggle]')).toHaveCount(0);
  await expect(firstSlot.locator('[data-tuning-boost-skill]')).toHaveCount(0);
  await expect(firstSlot.locator('[data-tuning-speed-buff-skill]')).toHaveCount(
    0,
  );
  await expect(
    firstSlot.locator('[data-tuning-speed-buff-toggle]'),
  ).toBeChecked();

  expect(
    await firstSlot.locator('.speed-tuning-fields').evaluate((element) =>
      [...element.children]
        .map((child) => {
          if (child.querySelector('[data-tuning-rune-speed]')) return 'runes';
          if (child.matches('[data-tuning-leader]')) return 'leader';
          if (child.matches('[data-tuning-boost]')) return 'boost';
          if (child.matches('[data-tuning-speed-buff]')) return 'speed-buff';
          if (child.querySelector('[data-tuning-swift]')) return 'swift';
          return null;
        })
        .filter(Boolean),
    ),
  ).toEqual(['runes', 'leader', 'boost', 'speed-buff', 'swift']);

  const swiftControl = firstSlot.getByLabel('Usa Swift');
  const speedBuffControl = firstSlot.locator('[data-tuning-speed-buff]');
  for (const control of [swiftControl.locator('..'), speedBuffControl]) {
    await expect(control).toHaveClass('speed-tuning-check');
    expect(
      await control.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          background: style.backgroundColor,
          border: style.borderTopWidth,
          parent: element.parentElement?.className,
        };
      }),
    ).toEqual({
      background: 'rgba(0, 0, 0, 0)',
      border: '0px',
      parent: 'speed-tuning-fields',
    });
  }

  expect(
    await firstSlot.locator('[data-tuning-summary]').evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        background: style.backgroundColor,
        border: style.borderTopWidth,
        padding: style.paddingTop,
      };
    }),
  ).toEqual({
    background: 'rgba(0, 0, 0, 0)',
    border: '0px',
    padding: '0px',
  });

  await expect(firstSlot.locator('[data-tuning-boost]')).toHaveClass(
    'speed-tuning-field',
  );
  const runeInputWidth = await firstSlot
    .locator('[data-tuning-rune-speed]')
    .evaluate((element) => element.getBoundingClientRect().width);
  const boostInputWidth = await firstSlot
    .locator('[data-tuning-boost-percent]')
    .evaluate((element) => element.getBoundingClientRect().width);
  expect(Math.abs(runeInputWidth - boostInputWidth)).toBeLessThan(1);

  await firstSlot.locator('[data-tuning-rune-speed]').fill('200');
  await selectMonster(page, 1, 'lushen', 'lushen');
  await selectMonster(page, 2, 'kahli', 'kahli-fire-1818');

  const secondSlot = page.locator('[data-tuning-slot]').nth(1);
  const thirdSlot = page.locator('[data-tuning-slot]').nth(2);
  await expect(secondSlot.locator('[data-tuning-result-value]')).toHaveText(
    /^\+\d+ SPD$/,
  );
  await expect(thirdSlot.locator('[data-tuning-result-value]')).toHaveText(
    /^\+\d+ SPD$/,
  );
  await expect(secondSlot.locator('[data-tuning-artifact]')).toBeVisible();
  await expect(thirdSlot.locator('[data-tuning-artifact]')).toBeVisible();
  await expect(secondSlot.locator('[data-tuning-artifact]')).toHaveClass(
    'speed-tuning-field',
  );
  expect(
    await secondSlot.locator('.speed-tuning-fields').evaluate((element) =>
      [...element.children]
        .map((child) => {
          if (child.matches('[data-tuning-leader]')) return 'leader';
          if (child.matches('[data-tuning-boost]')) return 'boost';
          if (child.matches('[data-tuning-speed-buff]')) return 'speed-buff';
          if (child.matches('[data-tuning-artifact]')) return 'artifact';
          if (child.querySelector('[data-tuning-swift]')) return 'swift';
          return null;
        })
        .filter(Boolean),
    ),
  ).toEqual(['leader', 'boost', 'speed-buff', 'artifact', 'swift']);
  expect(
    await secondSlot.locator('[data-tuning-artifact]').evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        background: style.backgroundColor,
        border: style.borderTopWidth,
        directInput:
          element.querySelector(':scope > [data-tuning-artifact-percent]') !==
          null,
      };
    }),
  ).toEqual({
    background: 'rgba(0, 0, 0, 0)',
    border: '0px',
    directInput: true,
  });

  const boostedSecondSpeed = await secondSlot
    .locator('[data-tuning-result-value]')
    .textContent();
  await firstSlot.locator('[data-tuning-boost-percent]').fill('0');
  await expect(firstSlot.locator('[data-tuning-boost-percent]')).toHaveValue(
    '',
  );
  await expect(secondSlot.locator('[data-tuning-result-value]')).not.toHaveText(
    boostedSecondSpeed ?? '',
  );

  await firstSlot.locator('[data-tuning-speed-buff-toggle]').uncheck();
  await expect(secondSlot.locator('[data-tuning-artifact]')).toBeHidden();
  await expect(thirdSlot.locator('[data-tuning-artifact]')).toBeHidden();

  await firstSlot.getByLabel('Usa Swift').check();
  await expect(firstSlot.locator('[data-tuning-result-value]')).toHaveText(
    /SPD$/,
  );
  const sharedState = new URL(page.url()).searchParams;
  expect(Object.fromEntries(sharedState)).toMatchObject({
    m1: 'bernard-wind-1579',
    r1: '200',
    boost1: '0',
    buff1: '0',
    swift1: '1',
    m2: 'lushen',
    m3: 'kahli-fire-1818',
  });
  expect(sharedState.has('artifact2')).toBe(false);
  expect(sharedState.has('artifact3')).toBe(false);
  expect(errors).toEqual([]);
});

test('identifica boost de ATB condicional e usa padrão conservador', async ({
  page,
}) => {
  await page.goto('/pt/summoners-war/spd-tuning');
  const firstSlot = page.locator('[data-tuning-slot]').nth(0);
  const conditionalLabel = firstSlot.locator('[data-tuning-boost-conditional]');

  await selectMonster(page, 0, 'bernard', 'bernard-wind-1579');
  await expect(conditionalLabel).toBeHidden();
  await expect(firstSlot.locator('[data-tuning-boost-percent]')).toHaveValue(
    '30',
  );

  await selectMonster(page, 0, 'mihyang', 'mihyang-water-613');
  await expect(conditionalLabel).toBeVisible();
  await expect(conditionalLabel).toHaveText(/Condicional/);
  await expect(firstSlot.locator('[data-tuning-boost-percent]')).toHaveValue(
    '',
  );

  await firstSlot.locator('[data-tuning-boost-percent]').fill('15');
  await expect(conditionalLabel).toBeVisible();
  expect(new URL(page.url()).searchParams.get('boost1')).toBe('15');
});

test('aplica boost de alvo único e mantém somente uma liderança ativa', async ({
  page,
}) => {
  await page.goto('/pt/summoners-war/spd-tuning');
  await selectMonster(page, 0, 'konamiya', 'konamiya-water-56');
  const firstSlot = page.locator('[data-tuning-slot]').nth(0);
  await expect(firstSlot.locator('[data-tuning-boost-percent]')).toHaveValue(
    '100',
  );
  await expect(firstSlot.locator('[data-tuning-effect-target]')).toBeVisible();
  await expect(firstSlot.locator('[data-tuning-target]')).toHaveValue('1');
  expect(
    await firstSlot.locator('.speed-tuning-fields').evaluate((element) =>
      [...element.children]
        .map((child) => {
          if (child.querySelector('[data-tuning-rune-speed]')) return 'runes';
          if (child.matches('[data-tuning-leader]')) return 'leader';
          if (child.matches('[data-tuning-boost]')) return 'boost';
          if (child.matches('[data-tuning-effect-target]')) return 'target';
          if (child.matches('[data-tuning-speed-buff]')) return 'speed-buff';
          if (child.querySelector('[data-tuning-swift]')) return 'swift';
          return null;
        })
        .filter(Boolean),
    ),
  ).toEqual(['runes', 'leader', 'boost', 'target', 'speed-buff', 'swift']);
  await firstSlot.locator('[data-tuning-boost-percent]').fill('0');
  await expect(firstSlot.locator('[data-tuning-boost-percent]')).toHaveValue(
    '',
  );
  await expect(firstSlot.locator('[data-tuning-effect-target]')).toBeVisible();
  await firstSlot.locator('[data-tuning-target]').selectOption('2');
  await expect(firstSlot.locator('[data-tuning-target]')).toHaveValue('2');

  await page.getByRole('button', { name: 'Limpar time' }).click();
  await selectMonster(page, 0, 'clara', 'clara');
  const firstLeader = firstSlot.locator('[data-tuning-leader-toggle]');
  await expect(firstLeader).toBeChecked();

  await selectMonster(page, 1, 'garo', 'garo-fire-246');
  const secondSlot = page.locator('[data-tuning-slot]').nth(1);
  const secondLeader = secondSlot.locator('[data-tuning-leader-toggle]');
  await expect(secondLeader).toBeChecked();
  await expect(secondLeader.locator('..')).toHaveClass('speed-tuning-check');
  await expect(firstLeader).not.toBeChecked();

  await selectMonster(page, 2, 'gemini', 'gemini-light-657');
  const thirdSlot = page.locator('[data-tuning-slot]').nth(2);
  const thirdLeader = thirdSlot.locator('[data-tuning-leader-toggle]');
  await expect(secondLeader).toBeChecked();
  await expect(thirdLeader).not.toBeChecked();

  await firstLeader.check();
  await expect(firstLeader).toBeChecked();
  await expect(secondLeader).not.toBeChecked();

  await selectMonster(page, 2, 'sylvia', 'sylvia-dark-882');
  await expect(thirdLeader).toBeChecked();
  await expect(firstLeader).not.toBeChecked();
  await thirdSlot.getByRole('combobox').fill('');
  await expect(secondLeader).toBeChecked();

  await page.getByRole('button', { name: 'Limpar time' }).click();
  await expect(page.getByLabel('Torre SPD')).toHaveValue('15');
  await expect(firstSlot.getByRole('combobox')).toHaveValue('');
  await expect(firstSlot.locator('[data-tuning-result-value]')).toHaveText('-');
});

test('reconhece buff de SPD em área da Adriana e do Chilling', async ({
  page,
}) => {
  await page.goto('/pt/summoners-war/spd-tuning');
  const firstSlot = page.locator('[data-tuning-slot]').nth(0);

  await selectMonster(page, 0, 'adriana', 'adriana-water-2021');
  await expect(firstSlot.locator('[data-tuning-speed-buff]')).toBeVisible();
  await expect(
    firstSlot.locator('[data-tuning-speed-buff-toggle]'),
  ).toBeChecked();

  await selectMonster(page, 0, 'chilling', 'chilling-water-958');
  await expect(firstSlot.locator('[data-tuning-speed-buff]')).toBeVisible();
  await expect(
    firstSlot.locator('[data-tuning-speed-buff-toggle]'),
  ).toBeChecked();
  await expect(firstSlot.locator('[data-tuning-initial-buffs]')).toBeVisible();
  await expect(
    firstSlot.locator('[data-tuning-initial-buffs-select]'),
  ).toHaveValue('2');
  await expect(firstSlot.locator('[data-tuning-result-value]')).toHaveText(
    '157 SPD',
  );
  await expect(firstSlot.locator('[data-tuning-result-detail]')).toContainText(
    '+ 40 da passiva',
  );
  expect(new URL(page.url()).searchParams.has('startBuffs1')).toBe(false);

  expect(
    await firstSlot.locator('.speed-tuning-fields').evaluate((element) =>
      [...element.children]
        .map((child) => {
          if (child.querySelector('[data-tuning-rune-speed]')) return 'runes';
          if (child.matches('[data-tuning-leader]')) return 'leader';
          if (child.matches('[data-tuning-initial-buffs]')) return 'initial';
          if (child.matches('[data-tuning-boost]')) return 'boost';
          if (child.matches('[data-tuning-effect-target]')) return 'target';
          if (child.matches('[data-tuning-speed-buff]')) return 'speed-buff';
          if (child.querySelector('[data-tuning-swift]')) return 'swift';
          return null;
        })
        .filter(Boolean),
    ),
  ).toEqual([
    'runes',
    'leader',
    'initial',
    'boost',
    'target',
    'speed-buff',
    'swift',
  ]);

  await firstSlot
    .locator('[data-tuning-initial-buffs-select]')
    .selectOption('1');
  await expect(firstSlot.locator('[data-tuning-result-value]')).toHaveText(
    '137 SPD',
  );
  expect(new URL(page.url()).searchParams.get('startBuffs1')).toBe('1');

  await page.reload();
  await expect(firstSlot.locator('[data-tuning-search]')).toHaveValue(
    'Chilling',
  );
  await expect(
    firstSlot.locator('[data-tuning-initial-buffs-select]'),
  ).toHaveValue('1');
  await expect(firstSlot.locator('[data-tuning-result-value]')).toHaveText(
    '137 SPD',
  );

  await firstSlot
    .locator('[data-tuning-initial-buffs-select]')
    .selectOption('0');
  await expect(firstSlot.locator('[data-tuning-result-value]')).toHaveText(
    '117 SPD',
  );
  expect(new URL(page.url()).searchParams.get('startBuffs1')).toBe('0');

  await selectMonster(page, 0, 'clara', 'clara');
  await expect(firstSlot.locator('[data-tuning-initial-buffs]')).toBeHidden();
  await expect(firstSlot.locator('[data-tuning-speed-buff]')).toBeHidden();
  expect(new URL(page.url()).searchParams.has('startBuffs1')).toBe(false);
});

test('amplifica o buff de SPD somente enquanto Miriam está ativa', async ({
  page,
}) => {
  await page.goto('/pt/summoners-war/spd-tuning');
  const slots = page.locator('[data-tuning-slot]');
  const firstSlot = slots.nth(0);
  const secondSlot = slots.nth(1);
  const thirdSlot = slots.nth(2);
  const passiveControl = secondSlot.locator('[data-tuning-miriam-passive]');

  await selectMonster(page, 1, 'miriam', 'miriam-fire-1897');
  await expect(passiveControl).toBeVisible();
  await expect(passiveControl).toHaveText(
    'Amplifica o efeito do buff de SPD em 35%',
  );
  await expect(passiveControl.locator('input')).toBeChecked();
  await expect(passiveControl.locator('input')).toBeDisabled();
  expect(
    await passiveControl.evaluate((element) => {
      const style = getComputedStyle(element);
      return { opacity: style.opacity, cursor: style.cursor };
    }),
  ).toEqual({ opacity: '1', cursor: 'default' });

  await selectMonster(page, 0, 'bernard', 'bernard-wind-1579');
  await firstSlot.locator('[data-tuning-rune-speed]').fill('200');
  await selectMonster(page, 2, 'lushen', 'lushen');

  const amplifiedSecondResult = await secondSlot
    .locator('[data-tuning-result-value]')
    .textContent();
  const amplifiedThirdResult = await thirdSlot
    .locator('[data-tuning-result-value]')
    .textContent();

  await firstSlot.locator('[data-tuning-speed-buff-toggle]').uncheck();
  await expect(passiveControl).toBeVisible();
  await expect(passiveControl.locator('input')).toBeChecked();
  await expect(secondSlot.locator('[data-tuning-result-value]')).not.toHaveText(
    amplifiedSecondResult ?? '',
  );
  await expect(thirdSlot.locator('[data-tuning-result-value]')).not.toHaveText(
    amplifiedThirdResult ?? '',
  );

  await firstSlot.locator('[data-tuning-speed-buff-toggle]').check();
  await secondSlot.getByRole('combobox').fill('');
  await expect(passiveControl).toBeHidden();
});

test('aplica limite estrito no tuning de Kabilla, Gemini e Talisman', async ({
  page,
}) => {
  await page.goto('/pt/summoners-war/spd-tuning');
  await selectMonster(page, 0, 'kabilla', 'kabilla-light-430');
  await selectMonster(page, 1, 'gemini', 'gemini-light-657');
  await selectMonster(page, 2, 'talisman', 'talisman-light-1680');

  const slots = page.locator('[data-tuning-slot]');
  const firstSlot = slots.nth(0);
  const secondSlot = slots.nth(1);
  const thirdSlot = slots.nth(2);

  await firstSlot.locator('[data-tuning-rune-speed]').fill('230');
  await firstSlot.getByLabel('Usa Swift').check();
  await secondSlot.getByLabel('Usa Swift').check();
  await thirdSlot.getByLabel('Usa Swift').check();
  await secondSlot.locator('[data-tuning-leader-toggle]').check();

  await expect(firstSlot.locator('[data-tuning-result-value]')).toHaveText(
    '391 SPD',
  );
  await expect(secondSlot.locator('[data-tuning-result-value]')).toHaveText(
    '+178 SPD',
  );
  await expect(thirdSlot.locator('[data-tuning-result-value]')).toHaveText(
    '+180 SPD',
  );
});

test('preserva a ordem por efeitos sem igualar a SPD de combate', async ({
  page,
}) => {
  await page.goto('/pt/summoners-war/spd-tuning');
  await selectMonster(page, 0, 'kroa', 'kroa-dark-980');
  await selectMonster(page, 1, 'tirsa', 'tirsa-wind-2430');
  await selectMonster(page, 2, 'mihyang', 'mihyang-water-613');

  const slots = page.locator('[data-tuning-slot]');
  const firstSlot = slots.nth(0);
  const secondSlot = slots.nth(1);
  const thirdSlot = slots.nth(2);

  await firstSlot.locator('[data-tuning-rune-speed]').fill('229');
  await firstSlot.locator('[data-tuning-boost-percent]').fill('15');
  await firstSlot.locator('[data-tuning-target]').selectOption('1');
  await firstSlot.locator('[data-tuning-speed-buff-toggle]').check();
  await firstSlot.getByLabel('Usa Swift').check();
  await secondSlot.getByLabel('Usa Swift').check();
  await thirdSlot.getByLabel('Usa Swift').check();
  await thirdSlot.locator('[data-tuning-leader-toggle]').check();

  await expect(firstSlot.locator('[data-tuning-result-value]')).toHaveText(
    '401 SPD',
  );
  await expect(secondSlot.locator('[data-tuning-result-value]')).toHaveText(
    '+165 SPD',
  );
  await expect(secondSlot.locator('[data-tuning-result-detail]')).toHaveText(
    '338 SPD de combate',
  );
  await expect(thirdSlot.locator('[data-tuning-result-value]')).toHaveText(
    '+221 SPD',
  );
  await expect(thirdSlot.locator('[data-tuning-result-detail]')).toHaveText(
    '365 SPD de combate',
  );
});

test('compartilha, restaura e normaliza o time pela URL', async ({ page }) => {
  await page.goto(
    '/pt/summoners-war/spd-tuning?utm_source=share&tower=10&m1=bernard-wind-1579&r1=200&boost1=0&m2=gemini-light-657&artifact2=12&swift2=1&leader=2&m3=talisman-light-1680&artifact3=20#resultado',
  );

  const slots = page.locator('[data-tuning-slot]');
  const firstSlot = slots.nth(0);
  const secondSlot = slots.nth(1);
  const thirdSlot = slots.nth(2);

  await expect(firstSlot.getByRole('combobox')).toHaveValue('Bernard');
  await expect(secondSlot.getByRole('combobox')).toHaveValue('Gemini');
  await expect(thirdSlot.getByRole('combobox')).toHaveValue('Talisman');
  await expect(page.getByLabel('Torre SPD')).toHaveValue('10');
  await expect(firstSlot.locator('[data-tuning-rune-speed]')).toHaveValue(
    '200',
  );
  await expect(firstSlot.locator('[data-tuning-boost-percent]')).toHaveValue(
    '',
  );
  await expect(
    firstSlot.locator('[data-tuning-speed-buff-toggle]'),
  ).toBeChecked();
  await expect(secondSlot.getByLabel('Usa Swift')).toBeChecked();
  await expect(secondSlot.locator('[data-tuning-leader-toggle]')).toBeChecked();
  await expect(
    secondSlot.locator('[data-tuning-artifact-percent]'),
  ).toHaveValue('12');
  await expect(thirdSlot.locator('[data-tuning-artifact-percent]')).toHaveValue(
    '20',
  );

  const resultBeforeReload = await slots
    .locator('[data-tuning-result-value]')
    .allTextContents();
  await page.reload();
  await expect(slots.nth(0).getByRole('combobox')).toHaveValue('Bernard');
  await expect(slots.nth(1).getByRole('combobox')).toHaveValue('Gemini');
  await expect(slots.nth(2).getByRole('combobox')).toHaveValue('Talisman');
  expect(
    await slots.locator('[data-tuning-result-value]').allTextContents(),
  ).toEqual(resultBeforeReload);
  expect(new URL(page.url()).searchParams.get('utm_source')).toBe('share');
  expect(new URL(page.url()).hash).toBe('#resultado');

  await page.getByRole('button', { name: 'Limpar time' }).click();
  const resetUrl = new URL(page.url());
  expect(Object.fromEntries(resetUrl.searchParams)).toEqual({
    utm_source: 'share',
  });
  expect(resetUrl.hash).toBe('#resultado');
  await expect(slots.nth(0).getByRole('combobox')).toHaveValue('');
  await expect(slots.nth(0).locator('[data-tuning-rune-speed]')).toHaveValue(
    '',
  );

  await page.evaluate(() => {
    window.history.pushState(
      null,
      '',
      '?utm_source=share&m1=konamiya-water-56&boost1=0&target1=3#resultado',
    );
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(slots.nth(0).locator('[data-tuning-search]')).toHaveValue(
    'Konamiya',
  );
  await expect(slots.nth(0).locator('[data-tuning-boost-percent]')).toHaveValue(
    '',
  );
  await expect(slots.nth(0).locator('[data-tuning-target]')).toHaveValue('2');

  await page.evaluate(() => {
    window.history.pushState(
      null,
      '',
      '?utm_source=share&m1=missing&tower=99&leader=8&swift1=true#resultado',
    );
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(slots.nth(0).locator('[data-tuning-search]')).toHaveValue('');
  await expect(page.getByLabel('Torre SPD')).toHaveValue('15');
  await expect
    .poll(() => page.url())
    .toContain('/pt/summoners-war/spd-tuning?utm_source=share#resultado');
});

test('alterna Arena e RTA com quatro monstros e preserva o quarto slot', async ({
  page,
}) => {
  await page.goto('/pt/summoners-war/spd-tuning?mode=arena');
  await expect(page.getByRole('radio', { name: 'Arena' })).toBeChecked();
  await expect(page.locator('[data-tuning-slot]:visible')).toHaveCount(4);
  await expect(page.locator('[data-tuning-context]')).toHaveText(
    'ORDEM DE ATAQUE NA ARENA',
  );

  await selectMonster(page, 0, 'bernard', 'bernard-wind-1579');
  await selectMonster(page, 1, 'lushen', 'lushen');
  await selectMonster(page, 2, 'kahli', 'kahli-fire-1818');
  await selectMonster(page, 3, 'talisman', 'talisman-light-1680');
  const slots = page.locator('[data-tuning-slot]');
  await slots.nth(0).locator('[data-tuning-rune-speed]').fill('200');
  await expect(slots.nth(3).locator('[data-tuning-result-value]')).toHaveText(
    /^\+\d+ SPD$/,
  );
  const arenaFourthResult = await slots
    .nth(3)
    .locator('[data-tuning-result-value]')
    .textContent();
  expect(new URL(page.url()).searchParams.get('m4')).toBe(
    'talisman-light-1680',
  );

  await page.getByRole('radio', { name: 'RTA' }).check();
  await expect(page.locator('[data-tuning-context]')).toHaveText(
    'ORDEM DE ATAQUE NO RTA',
  );
  await expect(page.locator('[data-tuning-note-copy]')).toContainText('1,5%');
  await expect(
    slots.nth(3).locator('[data-tuning-result-value]'),
  ).not.toHaveText(arenaFourthResult ?? '');
  expect(new URL(page.url()).searchParams.get('mode')).toBe('rta');

  await page.getByRole('radio', { name: 'Siege' }).check();
  await expect(page.locator('[data-tuning-slot]:visible')).toHaveCount(3);
  expect(new URL(page.url()).searchParams.has('mode')).toBe(false);
  expect(new URL(page.url()).searchParams.has('m4')).toBe(false);

  await page.getByRole('radio', { name: 'Arena' }).check();
  await expect(page.locator('[data-tuning-slot]:visible')).toHaveCount(4);
  await expect(slots.nth(3).locator('[data-tuning-search]')).toHaveValue(
    'Talisman',
  );
  expect(new URL(page.url()).searchParams.get('m4')).toBe(
    'talisman-light-1680',
  );
});

test('troca automaticamente a liderança válida entre Siege e Arena', async ({
  page,
}) => {
  await page.goto('/pt/summoners-war/spd-tuning');
  await selectMonster(page, 0, 'sylvia', 'sylvia-dark-882');
  await selectMonster(page, 1, 'vanessa', 'vanessa-fire-294');
  const slots = page.locator('[data-tuning-slot]');

  await expect(
    slots.nth(0).locator('[data-tuning-leader-toggle]'),
  ).toBeChecked();
  await expect(slots.nth(1).locator('[data-tuning-leader]')).toBeHidden();

  await page.getByRole('radio', { name: 'Arena' }).check();
  await expect(slots.nth(0).locator('[data-tuning-leader]')).toBeHidden();
  await expect(slots.nth(1).locator('[data-tuning-leader]')).toBeVisible();
  await expect(
    slots.nth(1).locator('[data-tuning-leader-toggle]'),
  ).toBeChecked();
  expect(new URL(page.url()).searchParams.get('leader')).toBe('2');
});

test('empilha os slots no mobile sem criar rolagem horizontal', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile');
  await page.goto('/pt/summoners-war/spd-tuning');
  await selectMonster(page, 0, 'bernard', 'bernard-wind-1579');

  const slots = page.locator('[data-tuning-slot]:visible');
  const boxes = await slots.evaluateAll((nodes) =>
    nodes.map((node) => {
      const rect = node.getBoundingClientRect();
      return {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      };
    }),
  );
  expect(boxes[1]!.top).toBeGreaterThan(boxes[0]!.top);
  expect(boxes[2]!.top).toBeGreaterThan(boxes[1]!.top);
  expect(Math.abs(boxes[0]!.left - boxes[1]!.left)).toBeLessThan(1);
  expect(Math.abs(boxes[0]!.width - boxes[1]!.width)).toBeLessThan(1);

  const firstArrowBox = await slots
    .nth(0)
    .locator('.speed-tuning-arrow')
    .boundingBox();
  expect(firstArrowBox).not.toBeNull();
  expect(firstArrowBox!.y).toBeGreaterThan(boxes[0]!.top + boxes[0]!.height);
  expect(firstArrowBox!.y + firstArrowBox!.height).toBeLessThan(boxes[1]!.top);
  expect(
    Math.abs(
      firstArrowBox!.x +
        firstArrowBox!.width / 2 -
        (boxes[0]!.left + boxes[0]!.width / 2),
    ),
  ).toBeLessThan(1);

  const firstSummary = slots.nth(0).locator('[data-tuning-summary]');
  const [monsterCopyBox, baseSpeedBox] = await Promise.all([
    firstSummary.locator('.speed-tuning-monster-copy').boundingBox(),
    firstSummary.locator('.speed-tuning-base').boundingBox(),
  ]);
  expect(monsterCopyBox).not.toBeNull();
  expect(baseSpeedBox).not.toBeNull();
  expect(
    Math.abs(
      monsterCopyBox!.y +
        monsterCopyBox!.height / 2 -
        (baseSpeedBox!.y + baseSpeedBox!.height / 2),
    ),
  ).toBeLessThan(1);
  expect(baseSpeedBox!.x).toBeGreaterThan(monsterCopyBox!.x);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});

test('empilha os slots de Siege, Arena e RTA em telas menores', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  for (const width of [390, 768, 1120]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/pt/summoners-war/spd-tuning');
    for (const mode of ['Siege', 'Arena', 'RTA']) {
      await page
        .locator('.speed-tuning-mode label')
        .filter({ hasText: mode })
        .click();
      const slots = page.locator('[data-tuning-slot]:visible');
      await expect(slots).toHaveCount(mode === 'Siege' ? 3 : 4);
      const boxes = await slots.evaluateAll((nodes) =>
        nodes.map((node) => {
          const { x, y, width, height } = node.getBoundingClientRect();
          return { x, y, width, height };
        }),
      );
      for (let index = 1; index < boxes.length; index++) {
        expect(boxes[index]!.y).toBeGreaterThanOrEqual(
          boxes[index - 1]!.y + boxes[index - 1]!.height,
        );
        expect(Math.abs(boxes[index]!.x - boxes[0]!.x)).toBeLessThanOrEqual(1);
        expect(
          Math.abs(boxes[index]!.width - boxes[0]!.width),
        ).toBeLessThanOrEqual(1);
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  }
});

import tracker6 from '../content/reviews/tracker-06.json' with { type: 'json' };
import originalPage from '../content/pages/train-and-gain.json' with { type: 'json' };
import altPage from '../content/experiments/train-and-gain-alt-1.json' with { type: 'json' };
import { routeAt, renderableRoutes, renderableReviewVersions, canRender } from '../lib/routing';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { calculateAwards, initialInput, wholeQuantity } from '../lib/award-calculator';

test('itemized awards handle separate quantities, supervisor limit, and inactive fields', () => {
  const result = calculateAwards({
    ...initialInput,
    completed: '12',
    planned: '8',
    selected: {
      approval: true,
      dsd: true,
      implementation: true,
      credentials: true,
      supervisor: true,
      clinical: true,
    },
    quantities: { credentials: '3', supervisor: '4', clinical: '10' },
  });
  expect(result?.total).toBe(51050);
  expect(result?.rows).toHaveLength(7);
  expect(
    calculateAwards({ ...initialInput, timing: 'planned', completed: '99', planned: '2' })?.total,
  ).toBe(4000);
  expect(
    calculateAwards({ ...initialInput, timing: 'completed', completed: '2', planned: '99' })?.total,
  ).toBe(4000);
  expect(
    calculateAwards({
      ...initialInput,
      selected: { supervisor: true },
      quantities: { supervisor: '5' },
    }),
  ).toBeNull();
  expect(
    calculateAwards({
      ...initialInput,
      selected: { supervisor: false },
      quantities: { supervisor: '5' },
    })?.total,
  ).toBe(0);
  for (const value of ['-1', '1.5', '', 'Infinity', '1e4', '9007199254740991'])
    expect(wholeQuantity(value)).toBeNull();
  expect(calculateAwards({ ...initialInput, completed: '1000' })?.total).toBe(2000000);
});
for (const width of [1440, 390, 320])
  test(`guided calculator, back/edit/reset, and accessibility at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/train-and-gain-alt-1/');
    const decline = page.getByRole('button', { name: 'Decline all optional tools', exact: true });
    await decline.waitFor();
    await decline.click();
    const finder = page.locator('#award-calculator');
    await expect(finder).toHaveCount(1);
    await page
      .locator('[data-alt-1-hero]')
      .screenshot({ path: `docs/evidence/award-calculator/hero-${width}.png` });
    expect(
      (await new AxeBuilder({ page }).include('[data-alt-1-hero]').analyze()).violations,
    ).toEqual([]);
    expect(
      await finder.evaluate((e) => parseFloat(getComputedStyle(e).paddingLeft)),
    ).toBeGreaterThanOrEqual(16);
    await expect(finder.getByRole('button', { name: 'Next', exact: false })).toBeDisabled();
    await finder.getByRole('radio', { name: 'We don’t train CNAs yet', exact: false }).check();
    await finder.getByRole('button', { name: 'Next', exact: false }).click();
    await expect(finder.getByRole('heading', { name: 'Training and add-ons' })).toBeFocused();
    await finder.getByLabel('CNAs already trained and certified').fill('12');
    await finder.getByLabel('CNAs expected to complete training and certification').fill('8');
    await finder
      .getByRole('checkbox', { name: 'Second Director of Staff Development', exact: false })
      .check();
    await finder.getByRole('checkbox', { name: 'CUSP supervisor training', exact: false }).check();
    await finder.getByLabel('Licensed-nurse supervisor training courses (up to 4)').fill('5');
    await finder.getByRole('button', { name: 'See my estimate', exact: false }).click();
    await expect(finder.getByRole('heading', { name: 'Training and add-ons' })).toBeVisible();
    await finder.getByLabel('Licensed-nurse supervisor training courses (up to 4)').fill('4');
    const a11y = await new AxeBuilder({ page }).include('#award-calculator').analyze();
    expect(a11y.violations).toEqual([]);
    await finder.screenshot({
      path: `docs/evidence/award-calculator/inputs-${width}.png`,
    });
    await finder.getByRole('button', { name: 'See my estimate', exact: false }).click();
    await expect(finder.getByRole('heading', { name: 'Your estimate' })).toBeFocused();
    await expect(finder).toContainText('$45,000');
    await expect(finder).toContainText('12 completed, 8 planned');
    await expect(page.locator('#contact_form')).toHaveCount(1);
    const resultA11y = await new AxeBuilder({ page }).include('#award-calculator').analyze();
    expect(resultA11y.violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await finder.screenshot({
      path: `docs/evidence/award-calculator/result-${width}.png`,
    });
    await finder.getByRole('button', { name: 'Edit quantities' }).click();
    await expect(finder.getByLabel('CNAs already trained and certified')).toHaveValue('12');
    await finder.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(
      finder.getByRole('radio', { name: 'We don’t train CNAs yet', exact: false }),
    ).toBeChecked();
    await finder.getByRole('button', { name: 'Next', exact: false }).click();
    await finder.getByRole('button', { name: 'See my estimate', exact: false }).click();
    await finder.getByRole('button', { name: 'Start again' }).click();
    await expect(finder.getByRole('button', { name: 'Next', exact: false })).toBeDisabled();
  });

test('alt-1 stays separate from the original and public discovery', async ({ page, request }) => {
  await page.goto('/train-and-gain/');
  await expect(page.locator('#award-calculator')).toHaveCount(0);
  await page.goto('/train-and-gain-alt-1/');
  await expect(page.locator('#award-calculator')).toHaveCount(1);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://yourcnastory.org/train-and-gain/',
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('.language-menu')).toHaveCount(0);
  const html = await request.get('/train-and-gain-alt-1/');
  expect(html.headers()['x-robots-tag']).toContain('noindex');
  const sitemap = await request.get('/sitemaps/en.xml');
  expect(await sitemap.text()).not.toContain('/train-and-gain-alt-1/');
});

test('alt-1 preserves its snapshot except for approved original-only edits', () => {
  const clean = (value: unknown): unknown =>
    JSON.parse(
      JSON.stringify(value, (key, item) => (key === 'data-alt-1-hero' ? undefined : item)),
    );
  const removeApprovedParagraph = (value: unknown): unknown => {
    if (Array.isArray(value))
      return value.map(removeApprovedParagraph).filter((item) => item !== undefined);
    if (value && typeof value === 'object') {
      const node = value as Record<string, unknown>;
      if (
        node.tag === 'p' &&
        Array.isArray(node.children) &&
        node.children.length === 1 &&
        (node.children[0] as Record<string, unknown>).value === tracker6.removeTrainGainParagraph
      )
        return undefined;
      return Object.fromEntries(
        Object.entries(node).map(([key, item]) => [key, removeApprovedParagraph(item)]),
      );
    }
    return value;
  };
  expect(JSON.stringify(altPage.blocks)).toContain(tracker6.removeTrainGainParagraph);
  expect(JSON.stringify(originalPage.blocks)).not.toContain(tracker6.removeTrainGainParagraph);
  expect(removeApprovedParagraph(clean(altPage.blocks))).toEqual(originalPage.blocks);
  expect(altPage.routeId).toBe('/train-and-gain-alt-1/');
  expect(originalPage.routeId).toBe('/train-and-gain/');
  expect(renderableRoutes().some((r) => r.path === '/train-and-gain-alt-1/')).toBe(false);
  expect(renderableReviewVersions().some((r) => r.path === '/train-and-gain-alt-1/')).toBe(true);
  expect(canRender(routeAt('/train-and-gain-alt-1/')!, false)).toBe(false);
  expect(routeAt('/train-and-gain-alt-1/')?.section).toBe('employers');
});

test('alt-1 hero pairs slide 15 copy with exactly one working finder', async ({ page }) => {
  await page.goto('/train-and-gain-alt-1/');
  const hero = page.locator('[data-alt-1-hero]');
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText(
    'Get $2,000 for every CNA you train',
  );
  await expect(hero.locator('#award-calculator')).toHaveCount(1);
  await expect(hero).toContainText('awarded to 70 facilities in the first half of 2026.');
  await expect(page.locator('h1')).toHaveCount(1);
  const left = await hero.locator('h1').boundingBox();
  const right = await hero.locator('#award-calculator').boundingBox();
  expect(right!.x).toBeGreaterThan(left!.x + left!.width);
  await expect(hero.locator('iframe')).toHaveCount(0);
  await expect(hero.getByRole('link', { name: 'Not sure? Ask CNAP' })).toHaveAttribute(
    'href',
    '#contact_form',
  );
  await page.goto('/train-and-gain/');
  await expect(page.locator('[data-alt-1-hero]')).toHaveCount(0);
  await expect(page.locator('#award-calculator')).toHaveCount(0);
});

for (const width of [1440, 390])
  test(`alt-1 matches the original background and shared header at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    const states = [];
    for (const route of ['/train-and-gain/', '/train-and-gain-alt-1/']) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      states.push(
        await page.evaluate((alt) => {
          const hero = document.querySelector(
            alt ? '[data-alt-1-hero]' : '.elementor-element-0d44549',
          )!;
          const overlay = hero.querySelector(
            alt ? '[data-alt-1-background-overlay]' : '.elementor-background-overlay',
          )!;
          const style = getComputedStyle(overlay);
          const header = document.querySelector('.site-header')!;
          return {
            background: getComputedStyle(hero).backgroundImage,
            overlay: {
              image: style.backgroundImage,
              position: style.backgroundPosition.replace(/^0px /, '0% '),
              size: style.backgroundSize,
              repeat: style.backgroundRepeat,
              opacity: style.opacity,
              blend: style.mixBlendMode,
            },
            header: {
              classes: header.className,
              height: header.getBoundingClientRect().height,
              font: getComputedStyle(header).fontFamily,
              logos: Array.from(header.querySelectorAll('img')).map((i) => ({
                src: i.getAttribute('src'),
                width: i.getAttribute('width'),
                height: i.getAttribute('height'),
                display: getComputedStyle(i).display,
              })),
              links: Array.from(header.querySelectorAll('a')).map((a) => ({
                text: a.textContent?.trim(),
                href: a.getAttribute('href'),
              })),
            },
          };
        }, route.includes('alt-1')),
      );
    }
    expect(states[1]).toEqual(states[0]);
  });

for (const width of [1440, 390])
  test(`both alt-1 calculators work independently with unique labels at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/train-and-gain-alt-1/');
    await page.getByRole('button', { name: 'Decline all optional tools', exact: true }).click();
    const hero = page.locator('#award-calculator'),
      lower = page.locator('#award-calculator-details');
    await expect(hero).toHaveCount(1);
    await expect(lower).toHaveCount(1);
    const intro = page.locator('.elementor-element-6a3ab44');
    expect((await lower.boundingBox())!.y).toBeGreaterThanOrEqual(
      (await intro.boundingBox())!.y + (await intro.boundingBox())!.height - 1,
    );
    for (const [finder, count] of [
      [hero, '2'],
      [lower, '3'],
    ] as const) {
      await finder.getByRole('radio', { name: 'We run our own CNA program', exact: false }).check();
      await finder.getByRole('button', { name: 'Next', exact: false }).click();
      await finder.getByLabel('CNAs already trained and certified').fill(count);
    }
    expect(
      await page.evaluate(() => {
        const ids = Array.from(
          document.querySelectorAll('#award-calculator [id],#award-calculator-details [id]'),
        ).map((e) => e.id);
        return ids.length === new Set(ids).size;
      }),
    ).toBe(true);
    expect(
      (
        await new AxeBuilder({ page })
          .include('#award-calculator')
          .include('#award-calculator-details')
          .analyze()
      ).violations,
    ).toEqual([]);
    await hero.getByRole('button', { name: 'See my estimate', exact: false }).click();
    await lower.getByRole('button', { name: 'See my estimate', exact: false }).click();
    await expect(hero).toContainText('$4,000');
    await expect(lower).toContainText('$6,000');
    await lower.screenshot({ path: `docs/evidence/award-calculator/lower-restored-${width}.png` });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });

import { test, expect } from '@playwright/test';
import { routeAt } from '../lib/routing';
import { metadataFor } from '../lib/metadata';
import { languageSitemap } from '../lib/seo';
const campaigns = ['/in-demand/', '/purpose/', '/es/carreras-en-demanda/', '/es/vocacion/'];
test('campaign pages remain directly accessible and excluded from search-engine sitemaps', async ({
  request,
}) => {
  for (const path of campaigns) {
    const route = routeAt(path)!;
    expect(metadataFor(route, true).robots).toContain('noindex');
    expect(languageSitemap(route.locale)).not.toContain('https://yourcnastory.org' + path + '<');
    expect((await request.get(path)).status()).toBe(200);
  }
});
test('retired application redirects directly and contact page lists both approved emails', async ({
  request,
  page,
}) => {
  for (const path of ['/cnap-employer-signup/', '/cnap-employer-signup']) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(new URL(response.headers().location, 'http://127.0.0.1:3101').pathname).toBe(
      '/train-and-gain/',
    );
  }
  await page.goto('/contact-us/');
  for (const email of ['info@yourcnastory.org', 'zhatfield@cahf.org'])
    await expect(page.locator('#main a[href="mailto:' + email + '"]')).toBeVisible();
});
for (const width of [390, 1440])
  test('campaign pages and contact layout fit viewport ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [...campaigns, '/contact-us/']) {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        path,
      ).toBe(true);
      await expect(page.locator('iframe')).toHaveCount(0);
    }
  });
test('Community Resources videos use a single click to open a disposable lightbox', async ({
  page,
}) => {
  await page.route(/youtube\.com|vidyard\.com/, (r) => r.abort());
  await page.goto('/community-resources/');
  await page.getByRole('button', { name: 'Decline all optional tools', exact: true }).click();
  const trigger = page.locator('.native-video-poster').first();
  await trigger.click();
  await expect(page.locator('dialog[open] iframe')).toHaveAttribute('src', /autoplay=1/);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(page.locator('iframe')).toHaveCount(0);
});

test('Employer benefits show three cards above four on desktop', async ({ page }) => {
  await page.goto('/employers/');
  const first = await page
    .locator('.the7_icon_box_grid_widget-adb07a1 .wf-cell')
    .evaluateAll((es) => es.map((e) => e.getBoundingClientRect().top));
  const second = await page
    .locator('.the7_icon_box_grid_widget-8a0a680 .wf-cell')
    .evaluateAll((es) => es.map((e) => e.getBoundingClientRect().top));
  expect(first).toHaveLength(3);
  expect(second).toHaveLength(4);
  expect(Math.max(...first) - Math.min(...first)).toBeLessThan(2);
  expect(Math.max(...second) - Math.min(...second)).toBeLessThan(2);
  expect(Math.min(...second)).toBeGreaterThan(Math.max(...first));
});

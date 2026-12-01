import { test, expect } from '@playwright/test';
for (const locale of ['en', 'es']) {
  test('search language, clear, empty state and focus ' + locale, async ({ page }) => {
    await page.goto(locale === 'es' ? '/es/' : '/');
    const trigger = page.locator('.search-toggle');
    await trigger.click();
    const input = page.getByRole('searchbox');
    await expect(input).toBeFocused();
    await input.fill(locale === 'es' ? 'enfermería' : 'nursing');
    await expect(page.locator('.search-results a').first()).toBeVisible();
    const urls = await page
      .locator('.search-results a')
      .evaluateAll((es) => es.map((e) => e.getAttribute('href')!));
    expect(
      urls.every((url) => (locale === 'es' ? url.startsWith('/es/') : !url.startsWith('/es/'))),
    ).toBe(true);
    await input.press('ArrowDown');
    await expect(page.locator('.search-results a').first()).toBeFocused();
    await input.fill('zzzznonexistentquery');
    await expect(page.locator('.search-results a')).toHaveCount(0);
    await expect(page.locator('.search-status')).toContainText(locale === 'es' ? 'No' : 'No');
    await page.locator('.search-clear').click();
    await expect(input).toHaveValue('');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });
}
test('FAQ and video dialogs support keyboard and restore focus', async ({ page }) => {
  await page.route(/youtube\.com/, (r) => r.abort());
  await page.goto('/frequently-asked-questions/');
  const question = page.locator('button.elementor-tab-title').first();
  await question.focus();
  await question.press('Enter');
  await expect(question).toHaveAttribute('aria-expanded', 'true');
  await question.press('Space');
  await expect(question).toHaveAttribute('aria-expanded', 'false');
  await page.goto('/cna-training-providers/');
  const video = page.locator('.native-video-trigger').first();
  await video.focus();
  await video.press('Enter');
  await expect(page.locator('.native-video-dialog[open] iframe')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(video).toBeFocused();
  await expect(page.locator('.native-video-dialog iframe')).toHaveCount(0);
});
test('form errors are accessible and a double submit makes one mock request', async ({ page }) => {
  await page.goto('/career-seekers/');
  const form = page.locator('.native-signup');
  await form.locator('[type=submit]').click();
  await expect(form.locator('[name=FNAME]')).toBeFocused();
  await expect(form.locator('[name=FNAME]')).toHaveAttribute('aria-invalid', 'true');
  for (const [name, value] of Object.entries({
    FNAME: 'Test',
    LNAME: 'Person',
    MMERGE4: '90210',
    EMAIL: 'test@example.invalid',
  }))
    await form.locator('[name=' + name + ']').fill(value);
  await form.locator('[name=MMERGE3][value=English]').check();
  let requests = 0;
  await page.route('**/api/signup/', async (route) => {
    requests++;
    await new Promise((resolve) => setTimeout(resolve, 250));
    await route.fulfill({ json: { code: 'mock', fields: [] } });
  });
  await form.evaluate((f: HTMLFormElement) => {
    f.requestSubmit();
    f.requestSubmit();
  });
  await expect(form.locator('[role=status]').last()).toContainText('No subscription');
  expect(requests).toBe(1);
});

test('server signup validates, accepts mock input and rate limits without external requests', async ({
  request,
}) => {
  const input = {
    firstName: 'Test',
    lastName: 'Person',
    zip: '90210',
    email: 'test@example.invalid',
    sms: '',
    countryCode: '+1',
    language: 'es',
  };
  const endpoint = '/api/signup/';
  const headers = { 'x-real-ip': '192.0.2.44' };
  const invalid = await request.post(endpoint, { headers, data: { ...input, email: 'invalid' } });
  expect(invalid.status()).toBe(400);
  expect((await invalid.json()).fields).toContain('email');
  const accepted = await request.post(endpoint, { headers, data: input });
  expect(accepted.status()).toBe(200);
  expect((await accepted.json()).code).toBe('mock');
  expect(accepted.headers()['cache-control']).toBe('no-store');
  for (let i = 0; i < 4; i++)
    expect((await request.post(endpoint, { headers, data: input })).status()).toBe(200);
  const limited = await request.post(endpoint, { headers, data: input });
  expect(limited.status()).toBe(429);
  expect(limited.headers()['retry-after']).toBeTruthy();
  expect(
    (
      await request.post(endpoint, { headers: { origin: 'https://example.invalid' }, data: input })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post(endpoint, { headers: { 'content-type': 'application/json' }, data: '{' })
    ).status(),
  ).toBe(400);
});

test('privacy contents links preserve anchors and collapse on mobile', async ({ page }) => {
  await page.goto('/privacy-policy/');
  const contents = page.locator('nav.elementor-widget-table-of-contents');
  await expect(contents.locator('ol a')).toHaveCount(8);
  const security = contents.getByRole('link', { name: 'Security', exact: true });
  await security.click();
  await expect(page).toHaveURL(/#elementor-toc__heading-anchor-2$/);
  await expect(page.locator('#elementor-toc__heading-anchor-2')).toHaveText('Security');
  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = contents.locator('button');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.focus();
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
});
test('search includes collapsed FAQ answer text and carousel motion controls respond', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('.privacy-banner .privacy-action').nth(1).click();
  const pause = page.locator('.carousel-motion-control');
  await pause.click();
  await expect(pause).toHaveText('Resume automatic slides');
  await expect(page.locator('.native-carousel .native-motion-toggle')).toHaveCount(0);
  await page.locator('.search-toggle').click();
  await page.getByRole('searchbox').fill('steppingstone');
  await expect(
    page.locator('.search-results a[href="/frequently-asked-questions/"]'),
  ).toBeVisible();
});

test('career content grids stay readable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/career-seekers/');
  const card = page.locator('.wf-cell.shown').first();
  await expect(card).toBeVisible();
  await expect(card).toHaveCSS('opacity', '1');
  await page.goto('/careerpaths/careers-in-activities/');
  await expect(page.locator('.wf-cell.shown').first()).toHaveCSS('opacity', '1');
});

for (const path of ['/careerpaths/careers-in-nursing/', '/es/carreras/carreras-en-enfermeria/']) {
  test('career jump links stay on their current page ' + path, async ({ page }) => {
    await page.goto(path);
    await page.locator('.privacy-banner .privacy-action').nth(1).click();
    const jump = page.locator('a[href="#mds-coordinator"]').first();
    await expect(jump).toHaveCount(1);
    await jump.click();
    await expect(page).toHaveURL(new RegExp(path + '#mds-coordinator$'));
    await expect(page.locator('[id="mds-coordinator"]')).toBeVisible();
  });
}
for (const [locale, path] of [
  ['en', '/frequently-asked-questions/'],
  ['es', '/es/preguntas-frecuentes/'],
]) {
  for (const width of [1440, 390]) {
    test(`every FAQ answer visibly opens and closes ${locale} @ ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(path);
      const questions = page.locator('button.elementor-tab-title');
      await expect(questions).toHaveCount(11);
      for (let i = 0; i < 11; i++) {
        const question = questions.nth(i);
        const panelId = await question.getAttribute('aria-controls');
        expect(panelId).toBeTruthy();
        const answer = page.locator(`[id="${panelId}"]`);
        await expect(answer).toBeHidden();
        await question.click();
        await expect(question).toHaveAttribute('aria-expanded', 'true');
        await expect(answer).toBeVisible();
        await expect(answer).toContainText(/\S/);
        await question.press('Space');
        await expect(question).toHaveAttribute('aria-expanded', 'false');
        await expect(answer).toBeHidden();
        await question.press('Enter');
        await expect(answer).toBeVisible();
        await question.click();
        await expect(answer).toBeHidden();
      }
    });
  }
}
for (const path of ['/frequently-asked-questions/', '/es/preguntas-frecuentes/']) {
  for (const width of [320, 768, 1440]) {
    test(`signup stays inside its section as content grows ${path} @ ${width}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.locator('.privacy-banner .privacy-action').nth(1).click();
      const form = page.locator('.native-signup');
      const checkLayout = async () => {
        const result = await form.evaluate((element) => {
          const bounds = element.getBoundingClientRect();
          const section = element.closest('.elementor-top-section')!;
          const area = section.getBoundingClientRect();
          const previous = section.previousElementSibling?.getBoundingClientRect();
          const next = section.nextElementSibling?.getBoundingClientRect();
          const controls = Array.from(element.querySelectorAll('input:not([name="website"])'))
            .filter((input) => input.getClientRects().length > 0)
            .map((input) => input.getBoundingClientRect());
          return {
            contained: bounds.top >= area.top - 1 && bounds.bottom <= area.bottom + 1,
            clearAbove: !previous || bounds.top >= previous.bottom - 1,
            clearBelow: !next || bounds.bottom <= next.top + 1,
            fieldsContained: controls.every(
              (r) => r.left >= bounds.left - 1 && r.right <= bounds.right + 1,
            ),
            noOverflow: document.documentElement.scrollWidth <= innerWidth,
          };
        });
        expect(result).toEqual({
          contained: true,
          clearAbove: true,
          clearBelow: true,
          fieldsContained: true,
          noOverflow: true,
        });
      };
      await checkLayout();
      // Empty submission validates locally; no network signup or real subscription.
      await form.locator('[type="submit"]').click();
      await expect(form.locator('[role="alert"]')).toBeVisible();
      await checkLayout();
      await page.locator('button.elementor-tab-title').first().click();
      await expect(page.locator('.elementor-tab-content').first()).toBeVisible();
      await checkLayout();
    });
  }
}
for (const [locale, path] of [
  ['en', '/career-seekers/'],
  ['es', '/es/aspirantes/'],
]) {
  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 390, height: 844 },
    { width: 844, height: 390 },
  ]) {
    test(`video lightbox fits, keeps background inert and stops on close ${locale} @ ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      let loads = 0;
      await page.route('https://www.youtube.com/embed/**', async (route) => {
        loads++;
        await route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><html lang="en"><title>Test player</title><body><button>Player control</button></body></html>',
        });
      });
      await page.goto(path);
      const trigger = page.locator('.native-video-trigger').first();
      await expect(page.locator('.native-video-dialog iframe')).toHaveCount(0);
      expect(loads).toBe(0);
      await trigger.focus();
      await trigger.press('Enter');
      const dialog = page.locator('.native-video-dialog[open]');
      await expect(dialog).toBeVisible();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(dialog.locator('iframe')).toHaveAttribute(
        'src',
        /^https:\/\/www\.youtube\.com\/embed\//,
      );
      await expect(dialog.locator('.native-dialog-close')).toBeFocused();
      const rect = await dialog.boundingBox();
      expect(rect).not.toBeNull();
      expect(Math.abs(rect!.x + rect!.width / 2 - viewport.width / 2)).toBeLessThan(2);
      expect(Math.abs(rect!.y + rect!.height / 2 - viewport.height / 2)).toBeLessThan(2);
      expect(rect!.y).toBeGreaterThanOrEqual(0);
      expect(rect!.y + rect!.height).toBeLessThanOrEqual(viewport.height);
      const close = dialog.locator('.native-dialog-close');
      const closeRect = await close.boundingBox();
      expect(closeRect!.x).toBeGreaterThanOrEqual(0);
      expect(closeRect!.y).toBeGreaterThanOrEqual(0);
      expect(closeRect!.x + closeRect!.width).toBeLessThanOrEqual(viewport.width);
      expect(closeRect!.y + closeRect!.height).toBeLessThanOrEqual(viewport.height);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      expect(await dialog.evaluate((element) => element.matches(':modal'))).toBe(true);
      // Native modal inertness must prevent focus from reaching page controls.
      const backgroundControl = page.locator('.search-toggle');
      await backgroundControl.evaluate((element: HTMLElement) => element.focus());
      expect(
        await backgroundControl.evaluate((element) => element === document.activeElement),
      ).toBe(false);
      await close.focus();
      await page.keyboard.press('Escape');
      await expect(page.locator('.native-video-dialog[open]')).toHaveCount(0);
      await expect(page.locator('.native-video-dialog iframe')).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await trigger.click();
      await page.locator('.native-video-dialog[open] .native-dialog-close').click();
      await expect(page.locator('.native-video-dialog iframe')).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await trigger.click();
      await page.mouse.click(4, viewport.height / 2);
      await expect(page.locator('.native-video-dialog[open]')).toHaveCount(0);
      await expect(page.locator('.native-video-dialog iframe')).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
      await expect(page).toHaveURL(new RegExp(path + '$'));
    });
  }
}
for (const path of ['/', '/es/']) {
  test(`external foundation link opens an isolated tab ${path}`, async ({ page, context }) => {
    await context.route('https://www.cahf.org/**', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<title>External destination mock</title>' }),
    );
    await page.goto(path);
    await page.locator('.privacy-banner .privacy-action').nth(1).click();
    const [tab] = await Promise.all([
      context.waitForEvent('page'),
      page.locator('.footer-about a').click(),
    ]);
    await tab.waitForLoadState('domcontentloaded');
    expect(tab.url()).toBe('https://www.cahf.org/Education-Events/QCHF');
    expect(await tab.evaluate(() => window.opener)).toBeNull();
    await expect(page).toHaveURL(new RegExp(path + '$'));
    await tab.close();
  });
}

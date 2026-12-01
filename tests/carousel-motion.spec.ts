import { test, expect } from '@playwright/test';
import labels from '../content/ui/widgets.json' with { type: 'json' };
for (const locale of ['en', 'es'] as const) {
  test(
    'shared motion preference persists and respects device settings ' + locale,
    async ({ page }) => {
      await page.goto(locale === 'en' ? '/career-seekers/' : '/es/aspirantes/');
      await page.locator('.privacy-banner .privacy-action').nth(1).click();
      const control = page.locator('.carousel-motion-control');
      await expect(control).toHaveText(labels[locale].pauseSlides);
      await expect(page.locator('.native-carousel .native-motion-toggle')).toHaveCount(0);
      for (const carousel of await page.locator('.native-carousel').all()) {
        await expect(carousel.locator('.owl-prev')).toHaveCount(1);
        await expect(carousel.locator('.owl-next')).toHaveCount(1);
      }
      await control.click();
      await expect(control).toHaveText(labels[locale].resumeSlides);
      await expect(page.locator('.native-carousel[data-carousel-paused="false"]')).toHaveCount(0);
      await page.reload();
      await expect(control).toHaveText(labels[locale].resumeSlides);
      await control.click();
      await expect(control).toHaveText(labels[locale].pauseSlides);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(control).toBeDisabled();
      await expect(control).toHaveText(labels[locale].deviceMotionPaused);
      await expect(page.locator('.native-carousel[data-carousel-paused="false"]')).toHaveCount(0);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect(control).toBeEnabled();
      await expect(control).toHaveText(labels[locale].pauseSlides);
    },
  );
}
test('carousel advances automatically, pauses on hover/focus and loops both ways without duplicates', async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 390, height: 1000 });
  await page.goto('/careerpaths/careers-in-certified-nurse-assistant/');
  await page.locator('.privacy-banner .privacy-action').nth(1).click();
  const carousel = page.locator('.native-carousel').last();
  await carousel.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await expect(carousel.locator('.owl-next')).toBeEnabled();
  const first = carousel.locator('.owl-item').first();
  await expect(first).toHaveAttribute('data-slide-index', '0');
  await expect(carousel).not.toHaveAttribute('data-carousel-index', '0', { timeout: 10000 });
  await carousel.hover();
  const hoverIndex = await carousel.getAttribute('data-carousel-index');
  await page.waitForTimeout(6500);
  await expect(carousel).toHaveAttribute('data-carousel-index', hoverIndex!);
  await carousel.locator('.owl-stage').focus();
  await page.mouse.move(0, 0);
  const focusIndex = await carousel.getAttribute('data-carousel-index');
  await page.waitForTimeout(6500);
  await expect(carousel).toHaveAttribute('data-carousel-index', focusIndex!);
  const count = await carousel.locator('.owl-item').count();
  let index = Number(await carousel.getAttribute('data-carousel-index'));
  for (let i = 0; i < count + 1; i++) {
    await carousel.locator('.owl-next').click();
    index = (index + 1) % count;
    await expect(carousel).toHaveAttribute('data-carousel-index', String(index));
    await expect.poll(() => carousel.locator('.owl-stage').evaluate((e) => e.scrollLeft)).toBe(0);
  }
  while (index !== 0) {
    await carousel.locator('.owl-next').click();
    index = (index + 1) % count;
    await expect(carousel).toHaveAttribute('data-carousel-index', String(index));
    await expect.poll(() => carousel.locator('.owl-stage').evaluate((e) => e.scrollLeft)).toBe(0);
  }
  await carousel.locator('.owl-prev').click();
  index = (index - 1 + count) % count;
  await expect(carousel).toHaveAttribute('data-carousel-index', String(index));
  await expect.poll(() => carousel.locator('.owl-stage').evaluate((e) => e.scrollLeft)).toBe(0);
  expect(
    new Set(
      await carousel
        .locator('.owl-item')
        .evaluateAll((es) => es.map((e) => e.getAttribute('data-slide-index'))),
    ).size,
  ).toBe(count);
});

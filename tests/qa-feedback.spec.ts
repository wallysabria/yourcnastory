import tracker6 from '../content/reviews/tracker-06.json' with { type: 'json' };
import cuspCourses from '../content/employers/cusp-courses.json' with { type: 'json' };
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

test('round 2 campaign buttons lead to each language finder and English typo is corrected', async ({
  page,
}) => {
  for (const path of campaigns) {
    await page.goto(path);
    const es = path.startsWith('/es/');
    const buttons = page.locator('#main a').filter({
      hasText: es ? /Programa de Capacitaci|proveedor de capacitaci/ : /Training Provider/,
    });
    expect(await buttons.count()).toBeGreaterThanOrEqual(2);
    for (const a of await buttons.all())
      await expect(a).toHaveAttribute(
        'href',
        es ? '/es/encuentra-un-centro-de-capacitacion/' : '/find-a-training-facility/',
      );
    if (path === '/in-demand/') {
      await expect(page.locator('#main')).not.toContainText('traning');
      await expect(page.locator('#main')).toContainText('I am looking for CNA training.');
    }
  }
});
test('approved Employer Resources removals preserve deep-link anchors', async ({ page }) => {
  await page.goto('/employer-resources/');
  await expect(page.locator('#main')).not.toContainText('CNAP: Who, What, Where and Why');
  await expect(page.locator('#main')).not.toContainText(
    'Nurse Assistant Training Programs (CNA Training Providers) in California',
  );
  for (const id of [
    'directory-natps',
    'webinar-facility-natps',
    'f-natp-application',
    'webinar-contracting-natps',
    'webinar-hosting-natps',
  ])
    await expect(page.locator('#' + id)).toHaveCount(1);
  await expect(
    page.getByRole('heading', {
      name: 'Development and Approval of a Facility Based NATP Application',
      exact: true,
    }),
  ).toHaveCount(0);
  await page.goto('/cnap-awards/');
  await expect(page.locator('#main a', { hasText: 'Contact CNAP Administrator.' })).toHaveCount(2);
  for (const a of await page.locator('#main a', { hasText: 'Contact CNAP Administrator.' }).all())
    await expect(a).toHaveAttribute('href', '/train-and-gain/#contact_form');
  await expect(page.locator('.awards-jump')).toContainText('Earn and Learn');
  await expect(page.locator('#main .native-carousel a[href*="directory-natps"]')).toHaveCount(0);
});
for (const width of [390, 1440])
  test('round 2 play controls are circular at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/career-seekers/', '/purpose/']) {
      await page.goto(path);
      const play = page.locator('.native-video-trigger.elementor-button:has(.fa-play)').first();
      await expect(play).toBeVisible();
      const box = await play.boundingBox();
      expect(box).toBeTruthy();
      expect(Math.abs(box!.width - box!.height)).toBeLessThan(1);
      expect(box!.width).toBeGreaterThanOrEqual(44);
    }
  });
test('round 2 timeline images remain without download controls in either language', async ({
  page,
}) => {
  for (const path of ['/certified-nurse-assistant-program/', '/es/programa-cna/']) {
    await page.goto(path);
    await expect(
      page
        .locator('#main a')
        .filter({ hasText: /Download the CNA Upskilling Timeline|Descarga el cronograma/ }),
    ).toHaveCount(0);
    const image = page.locator('#main img[alt*="CUSP"]');
    expect(await image.count()).toBeGreaterThan(0);
    await expect(page.locator('#main a:has(img[alt*="CUSP"])')).toHaveCount(0);
  }
});

test('round 2 nonlinked Spanish headings do not imitate links and career titles show link color', async ({
  page,
}) => {
  await page.goto('/es/programa-cna/');
  const heading = page
    .getByRole('heading', { name: 'Iniciar tu Carrera', exact: true })
    .locator('a');
  await heading.hover();
  expect(await heading.evaluate((e) => getComputedStyle(e).textDecorationLine)).toBe('none');
  await page.goto('/es/caminos-profesionales-en-el-cuidado-a-largo-plazo/');
  const link = page.locator('.e-loop-item h3 a').first();
  await expect(link).toHaveCSS('color', 'rgb(0, 92, 206)');
});
test('round 2 Awards has no empty list box or doubled example parenthesis', async ({ page }) => {
  await page.goto('/cnap-awards/');
  expect(
    await page
      .locator('[data-award-card] ul')
      .evaluateAll((es) => es.some((e) => !e.textContent?.trim())),
  ).toBe(false);
  await expect(page.locator('#main')).not.toContainText('((see example)');
  const title = page.locator('.elementor-element-6baacc9 .award-title');
  const lines = await title.evaluate(
    (e) => e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight),
  );
  expect(lines).toBeLessThanOrEqual(2.1);
});

for (const width of [390, 1440])
  test('round 3 timelines preserve natural proportions at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    for (const path of ['/certified-nurse-assistant-program/', '/es/programa-cna/']) {
      await page.goto(path);
      const images = page.locator('img.qa-cusp-timeline');
      expect(await images.count()).toBe(2);
      await page
        .locator(
          path.startsWith('/es/')
            ? '.visibleEs:has(img.qa-cusp-timeline)'
            : '.visibleEn:has(img.qa-cusp-timeline)',
        )
        .scrollIntoViewIfNeeded();
      await expect(page.locator('img.qa-cusp-timeline:visible')).toHaveCount(1);
      for (const image of await images.all()) {
        if (!(await image.isVisible())) continue;
        await image.scrollIntoViewIfNeeded();
        await expect(image).toBeVisible();
        await expect
          .poll(() => image.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0))
          .toBe(true);
        const sizes = await image.evaluate((e: HTMLImageElement) => ({
          w: e.getBoundingClientRect().width,
          h: e.getBoundingClientRect().height,
          nw: e.naturalWidth,
          nh: e.naturalHeight,
        }));
        expect(Math.abs(sizes.w / sizes.h - sizes.nw / sizes.nh)).toBeLessThan(0.02);
        expect(sizes.w).toBeLessThanOrEqual(sizes.nw + 1);
      }
    }
  });

test('round 3 discontinued links and removed webinar supporting content are absent', async ({
  page,
}) => {
  for (const path of [
    '/careerpaths/careers-in-social-services/',
    '/es/carreras/carreras-en-servicios-sociales/',
  ]) {
    await page.goto(path);
    await expect(
      page.locator(
        'a[href*="Social-Services-Designee-Certification-Program"], a[href*="SSDONLINE3"]',
      ),
    ).toHaveCount(0);
    await expect(page.locator('#main')).toContainText(
      path.startsWith('/es/') ? 'Servicios Sociales aprobado por el estado' : 'Social Services',
    );
    await expect(
      page.getByText('Social Services Designee Certification', { exact: true }),
    ).toBeVisible();
    await expect(
      page.locator('a').filter({ hasText: /Social Services Designee Certification/ }),
    ).toHaveCount(0);
  }
  await page.goto('/employer-resources/');
  for (const title of [
    'Contracting with a Community Based NATP',
    'Become a Clinical Rotation Hosting Site',
    'Request for Eligibility Check for SNF to Conduct NATP',
    'Community-based NATP Application Checklist',
  ])
    await expect(page.locator('#main')).not.toContainText(title);
  await expect(
    page.locator(
      'a[href*="employer-resources/#f-natp-application"], a[href*="employer-resources/#webinar-contracting-natps"], a[href*="employer-resources/#webinar-hosting-natps"]',
    ),
  ).toHaveCount(0);
});

for (const width of [1440, 390])
  test(`round 5 CUSP course summary and final duration FAQ at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/cusp-upskilling/');
    await page.getByRole('button', { name: 'Decline all optional tools', exact: true }).click();
    const intro = page.locator('.cusp-level-card').first();
    await expect(intro.locator('summary')).toContainText('CNA Micro-Certification/Training');
    const summary = intro.locator('.qa-cusp-course-summary');
    await expect(summary).toBeVisible();
    await expect(summary.locator('table')).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      const table = summary.locator('table').nth(i);
      await expect(table.locator('caption')).toHaveText(cuspCourses.groups[i].title);
      await expect(table.locator('tbody tr')).toHaveCount(3);
      for (let j = 0; j < 3; j++) {
        const course = cuspCourses.groups[i].courses[j];
        await expect(table.locator('tbody tr').nth(j)).toHaveText(
          course.level +
            course.hours +
            (course.hours === 1 ? ' hour' : ' hours') +
            '$' +
            course.cost,
        );
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await summary.screenshot({
      path: `docs/evidence/qa-feedback-round-05/cusp-summary-${width}.png`,
    });
    await page.goto('/faqs/');
    const faq = page.locator('.qa-cusp-duration-faq');
    const button = faq.getByRole('button', { name: cuspCourses.durationQuestion });
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.focus();
    await button.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(faq.getByRole('region')).toBeVisible();
    await expect(faq.locator('li')).toHaveText(cuspCourses.durationAnswers);
    expect(await faq.evaluate((e) => e.parentElement?.lastElementChild === e)).toBe(true);
    const allIds = await page
      .locator('[id]')
      .evaluateAll((es) => es.map((e) => e.id).filter((id) => id.includes('cusp-duration')));
    expect(new Set(allIds).size).toBe(allIds.length);
    await faq.screenshot({
      path: `docs/evidence/qa-feedback-round-05/cusp-duration-faq-${width}.png`,
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });

test('round 6 approved English copy and scoped removals', async ({ page }) => {
  for (const [path, edits] of Object.entries(tracker6.replacements)) {
    await page.goto(path);
    const text = await page.locator('#main').textContent();
    for (const [before, after] of edits) {
      expect(text).not.toContain(before);
      if (after) expect(text).toContain(after);
    }
  }
  await page.goto('/frequently-asked-questions/');
  await page.getByRole('button', { name: 'Decline all optional tools', exact: true }).click();
  await page
    .locator('.elementor-accordion-item')
    .filter({ hasText: tracker6.faqLevelAnswer })
    .getByRole('button')
    .click();
  await expect(page.getByRole('link', { name: 'CNA levels I-IV', exact: true })).toHaveAttribute(
    'href',
    '/cusp-upskilling/',
  );
  await page.goto('/train-and-gain/');
  await expect(page.locator('#main')).not.toContainText(tracker6.removeTrainGainParagraph);
  await expect(page.locator('#main')).toContainText('Earn and Learn Application Guide');
  await page.goto('/cusp-upskilling/');
  const text = await page.locator('#main').textContent();
  expect(text).not.toContain('next skill level*');
  expect(text).not.toContain('course(s)*');
  await page.goto('/employers/');
  await expect(page.locator('#main')).toContainText('CNAP is a statewide initiative');
  await expect(page.locator('#main')).toContainText(tracker6.awardTotalsParagraph);
});
for (const width of [1440, 390])
  test(`round 6 timeline readability and prominent finder contact guidance at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/certified-nurse-assistant-program/');
    await page.getByRole('button', { name: 'Decline all optional tools', exact: true }).click();
    const area = page.locator('.qa-wide-cusp-timeline');
    await area.scrollIntoViewIfNeeded();
    const img = area.locator('img.qa-cusp-timeline:visible');
    await expect(img).toBeVisible();
    const size = await img.evaluate((e: HTMLImageElement) => ({
      w: e.getBoundingClientRect().width,
      h: e.getBoundingClientRect().height,
      nw: e.naturalWidth,
      nh: e.naturalHeight,
    }));
    expect(Math.abs(size.w / size.h - size.nw / size.nh)).toBeLessThan(0.02);
    expect(size.w).toBeLessThanOrEqual(size.nw + 1);
    if (width === 1440) expect(size.w).toBeGreaterThan(620);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await area.screenshot({ path: `docs/evidence/qa-feedback-round-06/timeline-${width}.png` });
    await page.goto('/find-a-training-facility/');
    const notice = page.locator('.finder-notice-prominent');
    const form = page.locator('.finder-form');
    await expect(notice).toBeVisible();
    await expect(page.locator('.finder-notice')).toHaveCount(1);
    await expect(notice).toContainText(
      'Contact each facility to confirm training opportunities, schedules, and requirements.',
    );
    const n = (await notice.boundingBox())!,
      f = (await form.boundingBox())!;
    expect(n.y + n.height).toBeLessThanOrEqual(f.y + 1);
    expect(
      await notice.evaluate((e) => parseFloat(getComputedStyle(e).fontSize)),
    ).toBeGreaterThanOrEqual(16);
    await expect(page.getByLabel('Training type', { exact: true })).toHaveValue('');
    await notice.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: `docs/evidence/qa-feedback-round-06/finder-notice-${width}.png`,
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await page.goto('/es/encuentra-un-centro-de-capacitacion/');
    await expect(page.locator('.finder-notice-prominent')).toHaveCount(0);
    await expect(page.locator('.finder-notice')).toHaveCount(1);
  });

test('round 6 client follow-up uses confirmed totals and path-specific finder entry', async ({
  page,
}) => {
  await page.goto('/certified-nurse-assistant-program/');
  const links = page.locator('#main a[href*="find-a-training-facility"]');
  await expect(links).toHaveCount(2);
  await expect(links.nth(0)).toHaveAttribute(
    'href',
    '/find-a-training-facility/?trainingType=earn-and-learn',
  );
  await expect(links.nth(1)).toHaveAttribute('href', '/find-a-training-facility/');
  await page.goto('/find-a-training-facility/?trainingType=earn-and-learn');
  await expect(page.getByLabel('Training type', { exact: true })).toHaveValue('earn-and-learn');
  await page.goto('/find-a-training-facility/');
  await expect(page.getByLabel('Training type', { exact: true })).toHaveValue('');
  await page.goto('/find-a-training-facility/?trainingType=unverified');
  await expect(page.getByLabel('Training type', { exact: true })).toHaveValue('');
  await page.goto('/employers/');
  await expect(page.locator('#main')).toContainText(tracker6.awardTotalsParagraph);
  await expect(page.locator('#main')).not.toContainText('first half of 2026');
});

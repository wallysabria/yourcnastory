import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
const key = randomBytes(32).toString('hex');
const origin = 'http://127.0.0.1:3102';
const server = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3102'],
  {
    windowsHide: true,
    stdio: 'ignore',
    env: {
      ...process.env,
      VERCEL_ENV: 'preview',
      CHAT_MOCK_TEST_MODE: 'true',
      CHAT_MOCK_TEST_KEY: key,
    },
  },
);
let browser;
try {
  for (let i = 0; i < 100; i++) {
    try {
      await fetch(origin);
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  browser = await chromium.launch();
  const context = await browser.newContext({ extraHTTPHeaders: { 'x-chat-mock-key': key } });
  fs.mkdirSync('docs/evidence/phase-06', { recursive: true });
  const results = [];
  for (const locale of ['en', 'es'])
    for (const width of [1440, 390]) {
      const page = await context.newPage();
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${origin}/internal/chatbot-prototype/?locale=${locale}`);
      const open = page.getByRole('button', {
        name: locale === 'es' ? 'Abrir chat' : 'Open chat',
        exact: true,
      });
      await open.waitFor();
      await page.screenshot({
        path: `docs/evidence/phase-06/${locale}-${width}-launcher.png`,
        fullPage: true,
      });
      page.on('response', (r) => {
        if (r.url().includes('/api/chat')) console.log('Mock HTTP status', r.status());
      });
      await open.click();
      await page.getByRole('dialog').waitFor({ state: 'visible' });
      assert.equal(await page.locator('.chat-suggestions button').count(), 5);
      await page.locator('.chat-suggestions button').first().click();
      await page.locator('.chat-messages section').waitFor();
      await page.waitForFunction(
        () =>
          document.querySelector('.chat-messages a') ||
          document
            .querySelector('.chat-messages')
            ?.textContent?.includes('temporarily unavailable'),
      );
      assert.equal(
        await page.locator('.chat-messages a').count(),
        1,
        await page.locator('.chat-messages').innerText(),
      );
      const axe = await new AxeBuilder({ page }).include('dialog').analyze();
      assert.deepEqual(
        axe.violations.map((v) => v.id),
        [],
      );
      await page.screenshot({
        path: `docs/evidence/phase-06/${locale}-${width}-chat.png`,
        fullPage: true,
      });
      await page.keyboard.press('Escape');
      assert.equal(await open.evaluate((el) => document.activeElement === el), true);
      await page
        .getByRole('button', { name: locale === 'es' ? 'Ocultar saludo' : 'Dismiss greeting' })
        .click();
      await page.reload();
      await open.waitFor();
      assert.equal(await page.locator('.chat-greeting').count(), 0);
      await page.evaluate(() => sessionStorage.clear());
      results.push({
        locale,
        width,
        questions: 5,
        axeViolations: 0,
        escapeFocus: true,
        sessionDismissal: true,
      });
      await page.close();
    }
  const request = await context.request.post(`${origin}/api/chat/`, {
    data: { message: 'hello', locale: 'en', page: '/career-seekers/' },
  });
  assert.equal(request.status(), 200);
  // One visitor can ask thirty sequential questions without hitting normal-use limits.
  for (let i = 0; i < 30; i++) {
    const response = await context.request.post(`${origin}/api/chat/`, {
      data: { message: 'cost', locale: 'en', page: '/career-seekers/' },
    });
    assert.equal(response.status(), 200);
  }
  assert.equal((await fetch(`${origin}/api/chat/`)).status, 404);
  fs.writeFileSync(
    'docs/evidence/phase-06/mock-checks.json',
    JSON.stringify(
      { mockOnly: true, realModelAcceptance: false, results, normalUseThirtyQuestions: true },
      null,
      2,
    ) + '\n',
  );
  console.log('Private EN/ES desktop/mobile mock checks passed; thirty-question session passed.');
} finally {
  await browser?.close();
  server.kill();
}

import { expect, test } from '@playwright/test';

import { gotoWithRetry, loginAsAdmin, waitForAppHealthy } from './helpers';

test('contact submission appears in admin inbox', async ({ page, request }) => {
  await waitForAppHealthy(request);

  const stamp = Date.now();
  const subject = `E2E Contact ${stamp}`;
  const senderEmail = `e2e.visitor.${stamp}@example.com`;
  const submitButton = page.getByRole('button', { name: /Send Message/i });

  await gotoWithRetry(page, '/contact');
  await expect(submitButton).toBeEnabled({ timeout: 60_000 });
  await page.getByLabel(/Name/).fill('E2E Visitor');
  await page.getByLabel(/Email/).fill(senderEmail);
  await page.getByLabel(/Subject/).fill(subject);
  await page.getByLabel(/Message/).fill(`Testing contact pipeline ${stamp}`);

  await page.waitForTimeout(2200);
  await submitButton.click();
  await expect(page.getByRole('heading', { name: 'MESSAGE SENT' })).toBeVisible({
    timeout: 120_000,
  });

  await loginAsAdmin(page);
  await gotoWithRetry(page, '/admin/messages');
  await expect(page.getByText(subject)).toBeVisible({ timeout: 60_000 });
});

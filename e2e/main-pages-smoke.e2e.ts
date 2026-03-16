import { expect, test } from '@playwright/test';

import { gotoWithRetry, waitForAppHealthy } from './helpers';

test('main public pages render and navigation is not broken', async ({ page, request }) => {
  await waitForAppHealthy(request);

  const routes = ['/home', '/archive', '/tags', '/reflections', '/about', '/contact'];
  for (const route of routes) {
    const response = await request.get(route);
    expect(response.ok(), `Expected ${route} to load successfully`).toBeTruthy();

    await gotoWithRetry(page, route);
    await expect(page.locator('main').first()).toBeVisible();
    await expect(page.getByText('Application error')).toHaveCount(0);
  }

  await gotoWithRetry(page, '/home');
  const header = page.locator('header').first();
  await header
    .getByRole('link', { name: /\.\/archive/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/archive/);

  await header
    .getByRole('link', { name: /contact_me/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/contact/);
});

import { expect, test } from '@playwright/test';

import { loginAsAdmin, waitForAppHealthy } from './helpers';

test('admin login works and dashboard loads', async ({ page, request }) => {
  await waitForAppHealthy(request);
  await loginAsAdmin(page);

  await expect(page.getByText('Quick Actions')).toBeVisible();
  await expect(page.getByText('System Status')).toBeVisible();
});

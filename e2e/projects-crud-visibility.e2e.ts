import { expect, test } from '@playwright/test';

import {
  createProjectViaAdmin,
  deleteCurrentProjectFromEditor,
  gotoWithRetry,
  loginAsAdmin,
  waitForAppHealthy,
} from './helpers';

test('admin can perform project CRUD', async ({ page, request }) => {
  await waitForAppHealthy(request);
  await loginAsAdmin(page);

  const stamp = Date.now();
  const title = `E2E CRUD ${stamp}`;
  const updatedSummary = `Updated summary ${stamp}`;

  const { slug } = await createProjectViaAdmin(page, {
    title,
    summary: `Created summary ${stamp}`,
  });

  const saveChangesButton = page.getByRole('button', { name: 'Save Changes', exact: true });
  await expect(saveChangesButton).toBeEnabled({ timeout: 120_000 });
  await page.getByLabel('Summary').fill(updatedSummary);
  await saveChangesButton.click();
  await expect(saveChangesButton).toBeDisabled({ timeout: 120_000 });

  await gotoWithRetry(page, '/admin/projects');
  await expect(page.getByText(title)).toBeVisible();
  await gotoWithRetry(page, `/admin/projects/${slug}/edit`);
  await expect(page).toHaveURL(new RegExp(`/admin/projects/${slug}/edit`));
  await expect(page.getByLabel('Summary')).toHaveValue(updatedSummary);

  await deleteCurrentProjectFromEditor(page);
  await expect(page.getByText(title)).toHaveCount(0);
});

test('publish visibility rules are enforced on public APIs', async ({ page, request }) => {
  await waitForAppHealthy(request);
  await loginAsAdmin(page);

  const stamp = Date.now();
  const title = `E2E Visibility ${stamp}`;

  const { slug } = await createProjectViaAdmin(page, {
    title,
    summary: `Visibility summary ${stamp}`,
    visibility: 'Draft',
  });

  await expect
    .poll(async () => (await request.get(`/api/projects/public/${slug}`)).status(), {
      timeout: 120_000,
    })
    .toBe(404);

  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect
    .poll(async () => (await request.get(`/api/projects/public/${slug}`)).status(), {
      timeout: 120_000,
    })
    .toBe(200);

  await gotoWithRetry(page, `/admin/projects/${slug}/edit`);
  const unpublishButton = page.getByRole('button', {
    name: 'Unpublish to Draft',
    exact: true,
  });
  await expect(unpublishButton).toBeEnabled({ timeout: 120_000 });
  await unpublishButton.click();
  await expect
    .poll(async () => (await request.get(`/api/projects/public/${slug}`)).status(), {
      timeout: 120_000,
    })
    .toBe(404);

  await deleteCurrentProjectFromEditor(page);
});

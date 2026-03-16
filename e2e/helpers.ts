import { expect, type APIRequestContext, type Page } from '@playwright/test';

export const adminEmail =
  process.env.E2E_ADMIN_EMAIL || process.env.ADMIN_EMAIL || 'admin@redloodle.dev';
export const adminPassword =
  process.env.E2E_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || 'ChangeMe123!';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function waitForAppHealthy(request: APIRequestContext) {
  const maxAttempts = 30;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const response = await request.get('/api/health');
    if (response.ok()) return;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error('App health check did not become ready in time.');
}

export async function gotoWithRetry(page: Page, url: string) {
  const maxAttempts = 4;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 300_000 });
      return;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const isNavigationAbort = message.includes('ERR_ABORTED') || message.includes('detached');
      if (attempt === maxAttempts || !isNavigationAbort) {
        throw error;
      }
      await page.waitForTimeout(800);
    }
  }
}

export async function loginAsAdmin(page: Page) {
  await gotoWithRetry(page, '/admin');

  if (page.url().includes('/admin/login')) {
    const submitButton = page.getByRole('button', { name: 'Enter Admin' });
    await expect(submitButton).toBeEnabled({ timeout: 60_000 });

    await page.getByLabel('Email').fill(adminEmail);
    await page.getByLabel('Password').fill(adminPassword);
    await submitButton.click();

    const invalidCredentials = page.getByText('Invalid credentials.');
    await Promise.race([
      page.waitForURL(/\/admin(?:$|\?)/, { timeout: 60_000 }),
      invalidCredentials.waitFor({ state: 'visible', timeout: 60_000 }).then(() => {
        throw new Error(
          `Admin login failed for ${adminEmail}. Check E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD.`
        );
      }),
    ]);
  }

  await expect(page).toHaveURL(/\/admin(?:$|\?)/, { timeout: 60_000 });
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
}

export async function createProjectViaAdmin(
  page: Page,
  input: {
    title: string;
    summary: string;
    tools?: string;
    dateStarted?: string;
    year?: string;
    visibility?: 'Public' | 'Draft' | 'Private';
  }
): Promise<{ slug: string }> {
  await gotoWithRetry(page, '/admin/projects/new');
  await expect(page.getByRole('heading', { name: 'Create Project' })).toBeVisible();
  const createButton = page.getByRole('button', { name: 'Create Project' });
  await expect(createButton).toBeEnabled({ timeout: 60_000 });

  await page.getByLabel('Title').fill(input.title);
  await page.getByLabel('Summary').fill(input.summary);
  await page.getByLabel('Tools (comma separated)').fill(input.tools || 'Playwright, TypeScript');
  await page.getByLabel('Date Started').fill(input.dateStarted || '2026-03');
  await page.getByLabel('Year').fill(input.year || '2026');
  if (input.visibility) {
    await page.getByLabel('Visibility').selectOption(input.visibility);
  }

  await createButton.click();
  await expect(page.getByText('Saved successfully.')).toBeVisible({
    timeout: 180_000,
  });

  const expectedSlug = slugify(input.title);
  await gotoWithRetry(page, `/admin/projects/${expectedSlug}/edit`);
  await expect(page).toHaveURL(new RegExp(`/admin/projects/${expectedSlug}/edit`), {
    timeout: 120_000,
  });
  await expect(page.getByRole('button', { name: 'Save Changes', exact: true })).toBeEnabled({
    timeout: 120_000,
  });
  return { slug: expectedSlug };
}

export async function deleteCurrentProjectFromEditor(page: Page) {
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete Project' }).click();
  await gotoWithRetry(page, '/admin/projects');
  await expect(page).toHaveURL(/\/admin\/projects(?:$|\?)/, { timeout: 120_000 });
}

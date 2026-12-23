import { test, expect } from '@playwright/test';

test('home page shows the Material UI landing card', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Enterprise UI Lab');
  await expect(page.getByRole('heading', { name: 'Task Tracker' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open Ext JS demo' })).toBeVisible();
});

test('home page opens the Ext JS demo', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Open Ext JS demo' }).click();

  await expect(page).toHaveURL(/\/extjs\/index\.html$/);
  await expect(page.locator('#task-grid')).toBeVisible();
});

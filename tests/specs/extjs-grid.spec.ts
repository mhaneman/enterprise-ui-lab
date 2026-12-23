import { test, expect } from '@playwright/test';

test('Ext JS grid loads tasks from the API', async ({ page }) => {
  await page.goto('/extjs/index.html');

  await expect(page.locator('#task-grid')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add Task' })).toBeVisible();
  await expect(page.locator('.x-grid3-row').first()).toBeVisible();
});

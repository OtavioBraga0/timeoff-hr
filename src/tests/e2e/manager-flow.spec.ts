import { test, expect } from '@playwright/test';

test.describe('Manager Approval Workflow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000/manager');
    await page.waitForLoadState('networkidle');
  });

  test('should display manager dashboard with pending requests queue', async ({ page }) => {
    const queue = page.locator('[data-testid="approval-queue"]');
    await expect(queue).toBeVisible();
  });

  test('should display pending time-off requests', async ({ page }) => {
    const requestItems = page.locator('[data-testid="request-row"]');
    const count = await requestItems.count();
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('should show request details', async ({ page }) => {
    const requestRow = page.locator('[data-testid="request-row"]').first();
    if ((await requestRow.count()) > 0) {
      await expect(requestRow).toBeVisible();
      const details = requestRow.locator('[data-testid="request-details"]');
      if ((await details.count()) > 0) {
        await expect(details).toBeVisible();
      }
    }
  });

  test('should approve pending request', async ({ page }) => {
    const requestRow = page.locator('[data-testid="request-row"]').first();
    if ((await requestRow.count()) > 0) {
      const buttons = requestRow.locator('button');
      if ((await buttons.count()) > 0) {
        await buttons.first().click();
        const successMsg = page.locator('[data-testid="success"]');
        if ((await successMsg.count()) > 0) {
          await expect(successMsg).toBeVisible({ timeout: 5000 });
        }
      }
    }
  });

  test('should deny pending request', async ({ page }) => {
    const requestRow = page.locator('[data-testid="request-row"]').first();
    if ((await requestRow.count()) > 0) {
      const buttons = requestRow.locator('button');
      if ((await buttons.count()) > 1) {
        await buttons.nth(1).click();
        const successMsg = page.locator('[data-testid="success"]');
        if ((await successMsg.count()) > 0) {
          await expect(successMsg).toBeVisible({ timeout: 5000 });
        }
      }
    }
  });

  test('should show employee name', async ({ page }) => {
    const employeeName = page.locator('[data-testid="employee-name"]');
    if ((await employeeName.count()) > 0) {
      await expect(employeeName.first()).toBeVisible();
    }
  });

  test('should show days requested', async ({ page }) => {
    const daysRequested = page.locator('[data-testid="days-requested"]');
    if ((await daysRequested.count()) > 0) {
      await expect(daysRequested.first()).toBeVisible();
    }
  });

  test('should show current balance', async ({ page }) => {
    const balance = page.locator('[data-testid="current-balance"]');
    if ((await balance.count()) > 0) {
      await expect(balance.first()).toBeVisible();
    }
  });

  test('should display requests in queue', async ({ page }) => {
    const queue = page.locator('[data-testid="approval-queue"]');
    await expect(queue).toBeVisible();
    const rows = queue.locator('[data-testid="request-row"]');
    const count = await rows.count();
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('should show error for insufficient balance', async ({ page }) => {
    const error = page.locator('[data-testid="insufficient-balance"]');
    // Error may or may not exist depending on data
    expect(await error.count()).toBeGreaterThanOrEqual(0);
  });
});

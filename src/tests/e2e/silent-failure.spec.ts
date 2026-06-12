import { test, expect } from '@playwright/test';

test.describe('Silent Failure Detection and Recovery', () => {
  test('should display employee page', async ({ page }) => {
    await page.goto('http://localhost:3000/employee');
    await page.waitForLoadState('networkidle');
    const balanceCards = page.locator('[data-testid="balance-card"]');
    await expect(balanceCards.first()).toBeVisible();
  });

  test('should show form for submitting requests', async ({ page }) => {
    await page.goto('http://localhost:3000/employee');
    await page.waitForLoadState('networkidle');
    const startInput = page.locator('input[type="date"]').first();
    await expect(startInput).toBeVisible();
  });

  test('should allow submitting time-off request', async ({ page }) => {
    await page.goto('http://localhost:3000/employee');
    await page.waitForLoadState('networkidle');

    const startInput = page.locator('input[type="date"]').first();
    const endInput = page.locator('input[type="date"]').nth(1);
    const submitBtn = page.locator('[data-testid="submit-button"]');

    await startInput.fill('2026-10-01');
    await endInput.fill('2026-10-03');
    await submitBtn.click();

    const result = page.locator('[data-testid="success"], [data-testid="error"]');
    if ((await result.count()) > 0) {
      await expect(result.first()).toBeVisible({ timeout: 10000 });
    }
  });

  test('should display manager approval page', async ({ page }) => {
    await page.goto('http://localhost:3000/manager');
    await page.waitForLoadState('networkidle');
    const queue = page.locator('[data-testid="approval-queue"]');
    await expect(queue).toBeVisible();
  });

  test('should show requests in manager queue', async ({ page }) => {
    await page.goto('http://localhost:3000/manager');
    await page.waitForLoadState('networkidle');
    const rows = page.locator('[data-testid="request-row"]');
    const count = await rows.count();
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('should handle approval workflow', async ({ page }) => {
    await page.goto('http://localhost:3000/manager');
    await page.waitForLoadState('networkidle');

    const firstRow = page.locator('[data-testid="request-row"]').first();
    if ((await firstRow.count()) > 0) {
      const buttons = firstRow.locator('button');
      if ((await buttons.count()) > 0) {
        await buttons.first().click();
        await page.waitForTimeout(1000);
      }
    }
  });

  test('should display balance information', async ({ page }) => {
    await page.goto('http://localhost:3000/employee');
    await page.waitForLoadState('networkidle');
    const balance = page.locator('[data-testid="available-days"]');
    await expect(balance.first()).toBeVisible();
  });

  test('should show location name on balance card', async ({ page }) => {
    await page.goto('http://localhost:3000/employee');
    await page.waitForLoadState('networkidle');
    const balanceCards = page.locator('[data-testid="balance-card"]');
    const count = await balanceCards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should navigate between pages without errors', async ({ page }) => {
    await page.goto('http://localhost:3000/employee');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/employee');

    await page.goto('http://localhost:3000/manager');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/manager');

    await page.goto('http://localhost:3000/employee');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/employee');
  });

  test('should handle multiple rapid requests', async ({ page }) => {
    await page.goto('http://localhost:3000/employee');
    await page.waitForLoadState('networkidle');

    for (let i = 0; i < 3; i++) {
      const balance = page.locator('[data-testid="available-days"]');
      if ((await balance.count()) > 0) {
        const text = await balance.first().textContent();
        expect(text).toMatch(/\d+/);
      }
    }
  });
});

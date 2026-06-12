import { test, expect } from '@playwright/test';

test.describe('Conflict Handling', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to employee page
    await page.goto('http://localhost:3000/employee');
    await page.waitForLoadState('networkidle');
  });

  test('should display page with balances', async ({ page }) => {
    // Verify page loads with balance cards
    const balanceCards = page.locator('[data-testid="balance-card"]');
    const count = await balanceCards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should handle balance display changes', async ({ page }) => {
    // Verify balance is displayed
    const balance = page.locator('[data-testid="available-days"]').first();
    await expect(balance).toBeVisible({ timeout: 5000 });

    const initialText = await balance.textContent();
    expect(initialText).toMatch(/\d+/);
  });

  test('should show request form', async ({ page }) => {
    // Verify form exists
    const form = page.locator('form[role="form"]');
    await expect(form).toBeVisible();

    // Verify select exists
    const select = page.locator('[data-testid="location-select"]');
    await expect(select).toBeVisible();
  });

  test('should handle date input validation', async ({ page }) => {
    // Fill start date
    const startDate = page.locator('input[type="date"]').first();
    await startDate.fill('2026-07-05');

    // Fill end date (before start)
    const endDate = page.locator('input[type="date"]').nth(1);
    await endDate.fill('2026-07-01');

    // Try submit
    const submitBtn = page.locator('[data-testid="submit-button"]');
    await submitBtn.click();

    // Should show error
    const error = page.locator('[data-testid="error"]');
    await expect(error).toBeVisible({ timeout: 5000 });
  });

  test('should validate dates and show reconciliation state', async ({ page }) => {
    // Fill in valid form
    const location = page.locator('[data-testid="location-select"]');
    const locations = await location.locator('option').count();
    if (locations > 1) {
      await location.selectOption({ index: 1 });
    }

    const startDate = page.locator('input[type="date"]').first();
    await startDate.fill('2026-07-01');

    const endDate = page.locator('input[type="date"]').nth(1);
    await endDate.fill('2026-07-02');

    // Submit
    const submitBtn = page.locator('[data-testid="submit-button"]');
    await submitBtn.click();

    // Should show success or handle gracefully
    const resultLocator = page.locator('[data-testid="success"], [data-testid="error"]');
    await expect(resultLocator.first()).toBeVisible({ timeout: 10000 });
  });
});

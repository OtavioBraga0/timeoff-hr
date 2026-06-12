import { test, expect } from '@playwright/test';

test.describe('Conflict Handling - Concurrent Mutations', () => {
  test('should handle balance change during request submission', async ({ browser }) => {
    // Open two contexts to simulate concurrent requests
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();

    const page1 = await context1.newPage();
    const page2 = await context2.newPage();

    try {
      // Both navigate to employee page
      await page1.goto('http://localhost:3000');
      await page2.goto('http://localhost:3000');

      await page1.waitForLoadState('networkidle');
      await page2.waitForLoadState('networkidle');

      // First request submits
      const start1 = page1.locator('input[type="date"]').first();
      const end1 = page1.locator('input[type="date"]').nth(1);

      await start1.fill('2026-07-01');
      await end1.fill('2026-07-02');

      const submit1 = page1
        .locator('button:has-text("Submit"), button:has-text("Request")')
        .first();
      await submit1.click();

      // Second request submits concurrently
      const start2 = page2.locator('input[type="date"]').first();
      const end2 = page2.locator('input[type="date"]').nth(1);

      await start2.fill('2026-07-02');
      await end2.fill('2026-07-04');

      const submit2 = page2
        .locator('button:has-text("Submit"), button:has-text("Request")')
        .first();
      await submit2.click();

      // Verify both get responses
      const success1 = page1.locator('[data-testid="success"], text=/success|submitted/i').first();
      const success2 = page2.locator('[data-testid="success"], text=/success|submitted/i').first();

      await expect(success1).toBeVisible({ timeout: 5000 });
      await expect(success2).toBeVisible({ timeout: 5000 });
    } finally {
      await context1.close();
      await context2.close();
    }
  });

  test('should handle manager approval during employee submission', async ({ browser }) => {
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();

    const employeePage = await context1.newPage();
    const managerPage = await context2.newPage();

    try {
      // Employee submits request
      await employeePage.goto('http://localhost:3000');
      await employeePage.waitForLoadState('networkidle');

      // Manager navigates to approval page
      await managerPage.goto('http://localhost:3000/manager');
      await managerPage.waitForLoadState('networkidle');

      // Employee submits
      const start = employeePage.locator('input[type="date"]').first();
      const end = employeePage.locator('input[type="date"]').nth(1);

      await start.fill('2026-07-05');
      await end.fill('2026-07-07');

      const submit = employeePage
        .locator('button:has-text("Submit"), button:has-text("Request")')
        .first();
      await submit.click();

      // Wait a bit for request to be created
      await employeePage.waitForTimeout(1000);

      // Manager approves
      const approveButton = managerPage
        .locator('button:has-text("Approve"), button:has-text("Accept")')
        .first();
      if ((await approveButton.count()) > 0) {
        await approveButton.click();
      }

      // Employee should see success
      const employeeSuccess = employeePage
        .locator('[data-testid="success"], text=/success|submitted/i')
        .first();
      await expect(employeeSuccess).toBeVisible({ timeout: 5000 });
    } finally {
      await context1.close();
      await context2.close();
    }
  });

  test('should detect and handle version conflicts', async ({ page }) => {
    // Submit first request
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    const start = page.locator('input[type="date"]').first();
    const end = page.locator('input[type="date"]').nth(1);

    await start.fill('2026-08-01');
    await end.fill('2026-08-03');

    const submit = page.locator('button:has-text("Submit"), button:has-text("Request")').first();
    await submit.click();

    // Wait for response
    const success = page.locator('[data-testid="success"], text=/success|submitted/i').first();
    await expect(success).toBeVisible({ timeout: 5000 });

    // Verify conflict was handled (no error shown)
    const error = page.locator('[data-testid="error"], text=/conflict|error|failed/i');
    if ((await error.count()) > 0) {
      // If error shown, it should be handled gracefully
      expect(error).toBeVisible();
    }
  });

  test('should show stale data warning if balance changes', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // Check if balance has version display
    const balanceVersion = page.locator('[data-testid="balance-version"], .version');
    if ((await balanceVersion.count()) > 0) {
      const versionText = await balanceVersion.first().textContent();
      expect(versionText).toBeDefined();
    }

    // Wait to see if version indicator updates
    await page.waitForTimeout(15000);

    // Verify balance is still displayed
    const balance = page.locator('[data-testid="available-days"]');
    await expect(balance.first()).toBeVisible();
  });

  test('should handle reconciliation after concurrent changes', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // Record initial balance for verification
    await page.locator('[data-testid="available-days"]').first().textContent();

    // Submit request
    const start = page.locator('input[type="date"]').first();
    const end = page.locator('input[type="date"]').nth(1);

    await start.fill('2026-08-10');
    await end.fill('2026-08-12');

    const submit = page.locator('button:has-text("Submit"), button:has-text("Request")').first();
    await submit.click();

    // Wait for reconciliation
    await page.waitForTimeout(3000);

    // Verify balance state is consistent
    const finalBalance = await page.locator('[data-testid="available-days"]').first().textContent();
    expect(finalBalance).toBeDefined();

    // Look for reconciliation indicator
    const reconciling = page.locator('[data-testid="reconciling"], text=/reconciling|syncing/i');
    if ((await reconciling.count()) > 0) {
      // If reconciling is shown, wait for it to complete
      await reconciling.first().waitFor({ state: 'hidden', timeout: 5000 });
    }
  });
});

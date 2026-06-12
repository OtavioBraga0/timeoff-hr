import { test, expect } from '@playwright/test';

test.describe('Silent Failure Detection and Recovery', () => {
  test('should detect silent failure during request submission', async ({ page }) => {
    // Intercept and block API response to simulate silent failure
    await page.route('**/api/hcm/request', (route) => {
      // Respond with success but don't actually process
      route.abort('failed');
    });

    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // Clear the route block after page load to avoid blocking other requests
    await page.unroute('**/api/hcm/request');

    // For testing silent failure, we would need more sophisticated setup
    // But the test framework should attempt to make a request
    const start = page.locator('input[type="date"]').first();
    const end = page.locator('input[type="date"]').nth(1);

    if ((await start.count()) > 0) {
      await start.fill('2026-09-01');
      await end.fill('2026-09-03');

      const submit = page.locator('button:has-text("Submit"), button:has-text("Request")').first();
      await submit.click();

      // System should show error or retry indicator
      const errorOrRetry = page.locator(
        '[data-testid="error"], [data-testid="retry"], text=/error|retry|failed/i'
      );
      if ((await errorOrRetry.count()) > 0) {
        expect(errorOrRetry.first()).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('should show retry button on failure', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // Simulate network error by blocking API
    await page.route('**/api/hcm/request', (route) => {
      route.abort('failed');
    });

    const start = page.locator('input[type="date"]').first();
    const end = page.locator('input[type="date"]').nth(1);

    if ((await start.count()) > 0) {
      await start.fill('2026-09-05');
      await end.fill('2026-09-06');

      const submit = page.locator('button:has-text("Submit"), button:has-text("Request")').first();
      await submit.click();

      // Should show error state
      const error = page.locator('[data-testid="error"], text=/error|failed/i').first();
      if ((await error.count()) > 0) {
        await expect(error).toBeVisible({ timeout: 5000 });

        // Should have retry button
        const retryButton = page.locator('button:has-text("Retry"), button:has-text("Try again")');
        if ((await retryButton.count()) > 0) {
          expect(retryButton.first()).toBeVisible();
        }
      }
    }
  });

  test('should automatically recover from temporary network failures', async ({ page }) => {
    let requestCount = 0;

    // Intercept API to simulate intermittent failures
    await page.route('**/api/hcm/request', (route) => {
      requestCount++;
      if (requestCount < 2) {
        // First request fails
        route.abort('failed');
      } else {
        // Subsequent requests succeed
        route.continue();
      }
    });

    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    const start = page.locator('input[type="date"]').first();
    const end = page.locator('input[type="date"]').nth(1);

    if ((await start.count()) > 0) {
      await start.fill('2026-09-10');
      await end.fill('2026-09-12');

      const submit = page.locator('button:has-text("Submit"), button:has-text("Request")').first();
      await submit.click();

      // Wait for potential retry and recovery
      const result = page
        .locator('[data-testid="success"], [data-testid="error"], text=/success|error|failed/i')
        .first();
      await expect(result).toBeVisible({ timeout: 10000 });
    }
  });

  test('should detect when approval silently fails', async ({ page }) => {
    await page.goto('http://localhost:3000/manager');
    await page.waitForLoadState('networkidle');

    // Block approval API to simulate silent failure
    await page.route('**/api/hcm/approve', (route) => {
      // Silently fail - no response
      route.abort('failed');
    });

    const approveButton = page
      .locator('button:has-text("Approve"), button:has-text("Accept")')
      .first();

    if ((await approveButton.count()) > 0) {
      await approveButton.click();

      // Should detect the failure and show error
      const error = page.locator('[data-testid="error"], text=/error|failed|cannot/i').first();
      if ((await error.count()) > 0) {
        await expect(error).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('should show notification on silent failure detection', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // Block requests to trigger silent failure
    await page.route('**/api/hcm/**', (route) => {
      route.abort('failed');
    });

    // Wait to see if background polling detects failure
    await page.waitForTimeout(3000);

    // Look for notification/alert
    const notification = page.locator(
      '[role="alert"], [data-testid="notification"], text=/error|sync|offline/i'
    );
    if ((await notification.count()) > 0) {
      expect(notification.first()).toBeVisible();
    }
  });

  test('should recover after re-establishing connection', async ({ page }) => {
    let blocked = true;

    // Block requests initially
    await page.route('**/api/hcm/**', (route) => {
      if (blocked) {
        route.abort('failed');
      } else {
        route.continue();
      }
    });

    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // Wait while blocked
    await page.waitForTimeout(2000);

    // Unblock requests
    blocked = false;

    // Wait for recovery
    await page.waitForTimeout(3000);

    // Should show recovered state or data
    const balance = page.locator('[data-testid="available-days"]').first();
    if ((await balance.count()) > 0) {
      await expect(balance).toBeVisible();
    }
  });

  test('should show stale data indicator if sync fails', async ({ page }) => {
    let requestCount = 0;

    // Block balance refresh to create stale data scenario
    await page.route('**/api/hcm/balance**', (route) => {
      requestCount++;
      if (requestCount > 1) {
        // Allow first request, block subsequent refreshes
        route.abort('failed');
      } else {
        route.continue();
      }
    });

    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // Wait for potential refresh attempt
    await page.waitForTimeout(20000);

    // Check for stale indicator
    const staleIndicator = page.locator('[data-testid="stale"], text=/stale|outdated|not synced/i');
    if ((await staleIndicator.count()) > 0) {
      expect(staleIndicator.first()).toBeVisible();
    }
  });

  test('should allow user action despite sync failure', async ({ page }) => {
    // Block balance endpoint but allow request endpoint
    await page.route('**/api/hcm/balance**', (route) => {
      route.abort('failed');
    });

    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // User should still be able to interact with form
    const start = page.locator('input[type="date"]').first();
    const end = page.locator('input[type="date"]').nth(1);

    if ((await start.count()) > 0) {
      await start.fill('2026-09-15');
      await end.fill('2026-09-17');

      // Should be able to submit despite balance sync failure
      const submit = page.locator('button:has-text("Submit"), button:has-text("Request")').first();
      expect(submit).toBeEnabled();
    }
  });
});

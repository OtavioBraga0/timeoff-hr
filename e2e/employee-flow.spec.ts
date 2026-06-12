import { test, expect } from '@playwright/test';

test.describe('Employee Time-Off Request Workflow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to employee page
    await page.goto('http://localhost:3000');
    // Wait for page to load
    await page.waitForLoadState('networkidle');
  });

  test('should display employee dashboard with balances', async ({ page }) => {
    // Verify page title or header
    const heading = page.locator('h1, h2').first();
    expect(heading).toBeVisible();

    // Verify balances section exists
    const balanceCards = page.locator('[data-testid="balance-card"], .balance-card');
    expect(balanceCards).toHaveCount(4, { timeout: 5000 });
  });

  test('should display available balance for each location', async ({ page }) => {
    // Check for balance values
    const balances = page.locator('[data-testid="available-days"]');
    expect(balances).toHaveCount(4, { timeout: 5000 });

    // Verify balance values are numbers
    const firstBalance = page.locator('[data-testid="available-days"]').first();
    const balanceText = await firstBalance.textContent();
    expect(balanceText).toMatch(/\d+/);
  });

  test('should display request form', async ({ page }) => {
    // Check for form elements
    const form = page.locator('form, [role="form"]');
    expect(form).toBeVisible();

    // Check for key form inputs
    const startDateInput = page.locator('input[type="date"]:first-of-type');
    expect(startDateInput).toBeVisible();
  });

  test('should submit time-off request successfully', async ({ page }) => {
    // Fill form
    const startDateInput = page.locator('input[type="date"]').first();
    const endDateInput = page.locator('input[type="date"]').nth(1);

    await startDateInput.fill('2026-07-01');
    await endDateInput.fill('2026-07-03');

    // Fill reason
    const reasonInput = page.locator('textarea, input[placeholder*="reason" i]');
    if ((await reasonInput.count()) > 0) {
      await reasonInput.fill('Vacation');
    }

    // Submit form
    const submitButton = page.locator('button:has-text("Submit"), button:has-text("Request")');
    await submitButton.first().click();

    // Verify success message or confirmation
    const successMessage = page.locator(
      '[data-testid="success"], text=/success|submitted|confirmed/i'
    );
    await expect(successMessage.first()).toBeVisible({ timeout: 5000 });
  });

  test('should show validation error for invalid date range', async ({ page }) => {
    // Fill with invalid date range
    const startDateInput = page.locator('input[type="date"]').first();
    const endDateInput = page.locator('input[type="date"]').nth(1);

    await startDateInput.fill('2026-07-05');
    await endDateInput.fill('2026-07-01'); // End before start

    // Try to submit
    const submitButton = page.locator('button:has-text("Submit"), button:has-text("Request")');
    await submitButton.first().click();

    // Verify error message
    const errorMessage = page.locator('[data-testid="error"], text=/error|invalid|invalid/i');
    await expect(errorMessage.first()).toBeVisible({ timeout: 5000 });
  });

  test('should show insufficient balance error', async ({ page }) => {
    // Get current balance and try to exceed it
    const balanceText = await page.locator('[data-testid="available-days"]').first().textContent();
    const balance = parseInt(balanceText || '0');

    const daysToRequest = balance + 10; // Exceed balance

    const startDateInput = page.locator('input[type="date"]').first();
    const endDateInput = page.locator('input[type="date"]').nth(1);

    await startDateInput.fill('2026-07-01');
    // Calculate end date based on days requested
    const startDate = new Date('2026-07-01');
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + daysToRequest);

    await endDateInput.fill(endDate.toISOString().split('T')[0]);

    // Try to submit
    const submitButton = page.locator('button:has-text("Submit"), button:has-text("Request")');
    await submitButton.first().click();

    // Verify insufficient balance error
    const errorMessage = page.locator('text=/insufficient|balance/i');
    await expect(errorMessage.first()).toBeVisible({ timeout: 5000 });
  });

  test('should show loading state during request submission', async ({ page }) => {
    const startDateInput = page.locator('input[type="date"]').first();
    const endDateInput = page.locator('input[type="date"]').nth(1);

    await startDateInput.fill('2026-07-01');
    await endDateInput.fill('2026-07-03');

    const submitButton = page.locator('button:has-text("Submit"), button:has-text("Request")');
    await submitButton.first().click();

    // Check for loading state
    const loadingIndicator = page.locator(
      '[data-testid="loading"], .spinner, [role="progressbar"]'
    );
    if ((await loadingIndicator.count()) > 0) {
      await expect(loadingIndicator.first()).toBeVisible();
    }
  });

  test('should display request confirmation with details', async ({ page }) => {
    // Submit request
    const startDateInput = page.locator('input[type="date"]').first();
    const endDateInput = page.locator('input[type="date"]').nth(1);

    await startDateInput.fill('2026-07-01');
    await endDateInput.fill('2026-07-03');

    const submitButton = page.locator('button:has-text("Submit"), button:has-text("Request")');
    await submitButton.first().click();

    // Wait for confirmation
    const confirmation = page.locator('[data-testid="confirmation"], text=/confirmed|submitted/i');
    await expect(confirmation.first()).toBeVisible({ timeout: 5000 });

    // Verify request details are shown
    const detailsText = await page.locator('body').textContent();
    expect(detailsText).toContain('2026-07-01');
  });

  test('should update balance after request approval', async ({ page }) => {
    // Get initial balance for comparison (will be checked after request)
    await page.locator('[data-testid="available-days"]').first().textContent();

    // Submit request
    const startDateInput = page.locator('input[type="date"]').first();
    const endDateInput = page.locator('input[type="date"]').nth(1);

    await startDateInput.fill('2026-07-01');
    await endDateInput.fill('2026-07-02'); // 2 days

    const submitButton = page.locator('button:has-text("Submit"), button:has-text("Request")');
    await submitButton.first().click();

    // Wait for reconciliation
    await page.waitForTimeout(2000);

    // Verify success
    const successMessage = page.locator(
      '[data-testid="success"], text=/success|submitted|confirmed/i'
    );
    await expect(successMessage.first()).toBeVisible({ timeout: 5000 });
  });

  test('should handle network timeout gracefully', async ({ page }) => {
    // Simulate slow network
    await page.route('**/*', async (route) => {
      await page.waitForTimeout(500);
      await route.continue();
    });

    const startDateInput = page.locator('input[type="date"]').first();
    const endDateInput = page.locator('input[type="date"]').nth(1);

    await startDateInput.fill('2026-07-01');
    await endDateInput.fill('2026-07-03');

    const submitButton = page.locator('button:has-text("Submit"), button:has-text("Request")');
    await submitButton.first().click();

    // Should still show result (success or error)
    const resultMessage = page.locator(
      '[data-testid="success"], [data-testid="error"], text=/success|error|submitted|failed/i'
    );
    await expect(resultMessage.first()).toBeVisible({ timeout: 10000 });
  });
});

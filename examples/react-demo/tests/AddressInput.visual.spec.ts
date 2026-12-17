import { test, expect } from '@playwright/test';

test.describe('AddressInput visual regression', () => {
  test('renders LTR layout', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="address-input"]');
    await expect(page.locator('[data-testid="address-input"]')).toHaveScreenshot('address-input-ltr.png');
  });

  test('renders RTL layout with bidirectional isolation', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="address-input"]');
    await page.evaluate(() => {
      const container = document.querySelector('[data-testid="address-input"]')?.parentElement;
      if (container) container.setAttribute('dir', 'rtl');
    });
    await expect(page.locator('[data-testid="address-input"]')).toHaveScreenshot('address-input-rtl.png');
  });
});

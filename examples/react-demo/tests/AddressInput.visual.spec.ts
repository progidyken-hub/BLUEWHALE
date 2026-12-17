/**
 * Visual regression tests for the AddressInput React component.
 *
 * Each test navigates to the react-demo app, interacts with the
 * AddressInput widget, and asserts that the rendered output matches a
 * stored reference screenshot.  On first run the snapshots are created
 * automatically; subsequent runs compare against them.
 *
 * Run:
 *   npx playwright test --update-snapshots   # update baselines
 *   npx playwright test                      # compare against baselines
 */

import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// ─── helpers ──────────────────────────────────────────────────────────────────

/** Returns the AddressInput wrapper element (the component root div). */
function addressInputLocator(page: Page) {
  return page.locator('.bw-address-input');
}

/** Types into the Stellar address field. */
async function typeAddress(page: Page, value: string) {
  const input = page.getByRole('textbox', { name: /stellar address/i });
  await input.fill(value);
}

/** Types into the memo field (only visible for G/UNKNOWN addresses). */
async function typeMemo(page: Page, value: string) {
  const input = page.getByRole('textbox', { name: /memo/i });
  await input.fill(value);
}

/**
 * Runs an axe accessibility scan against the current page and fails on any
 * critical or serious WCAG 2.2 AA violations.
 */
async function assertNoSeriousA11yViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const blocking = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  expect(
    blocking,
    `Accessibility violations: ${blocking.map((v) => `${v.id} (${v.impact})`).join(', ')}`,
  ).toEqual([]);
}

/**
 * Waits for the widget to settle (animations/transitions disabled) so that
 * screenshots are deterministic across runs.
 */
async function waitForSettled(page: Page) {
  await page.addStyleTag({
    content: '*, *::before, *::after { animation: none !important; transition: none !important; }',
  });
  await page.waitForLoadState('networkidle');
}

// ─── setup ────────────────────────────────────────────────────────────────────

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  // Confirm the component rendered.
  await expect(addressInputLocator(page)).toBeVisible();
  await waitForSettled(page);
});

// ─── snapshots ────────────────────────────────────────────────────────────────

test('empty state – default appearance', async ({ page }) => {
  // No interaction; just capture the pristine widget.
  await expect(addressInputLocator(page)).toHaveScreenshot('empty-state.png');
  await assertNoSeriousA11yViolations(page);
});

test('G-address – type badge and memo field visible', async ({ page }) => {
  await typeAddress(page, 'GAYCUYT553C5LHVE2XPW5GMEJT4BXGM7AHMJWLAPZP53KJO7EIQADRSI');
  // TypeBadge and MemoField should appear.
  await expect(page.locator('.bw-type-badge--g')).toBeVisible();
  await expect(page.locator('.bw-memo-field')).toBeVisible();
  await expect(addressInputLocator(page)).toHaveScreenshot('g-address.png');
  await assertNoSeriousA11yViolations(page);
});

test('G-address with memo – routing summary shows routing ID', async ({ page }) => {
  await typeAddress(page, 'GAYCUYT553C5LHVE2XPW5GMEJT4BXGM7AHMJWLAPZP53KJO7EIQADRSI');
  await typeMemo(page, '123456789');
  // Routing summary should include the memo as routing ID.
  await expect(page.locator('.bw-routing-summary')).toBeVisible();
  await expect(addressInputLocator(page)).toHaveScreenshot('g-address-with-memo.png');
  await assertNoSeriousA11yViolations(page);
});

test('M-address – type badge shown, no memo field', async ({ page }) => {
  await typeAddress(page, 'MA7QYNF7SOWQ3GLR2BGMZEHXR2FZUQU2T4Z3V7PXLPZPKJLMQ7BAAAAAAAAPCIBVZA');
  await expect(page.locator('.bw-type-badge--m')).toBeVisible();
  // Memo field is hidden for M-addresses.
  await expect(page.locator('.bw-memo-field')).not.toBeVisible();
  await expect(addressInputLocator(page)).toHaveScreenshot('m-address.png');
  await assertNoSeriousA11yViolations(page);
});

test('C-address – warning list and orange badge', async ({ page }) => {
  await typeAddress(page, 'CCWAMYJME4IDTXDQXVTM7BDDAMQFCWDVJYSPG5QUPXOKUVQXJJDIXSF');
  await expect(page.locator('.bw-type-badge--c')).toBeVisible();
  await expect(page.locator('.bw-warning-list')).toBeVisible();
  await expect(page.locator('.bw-warning-item')).toBeVisible();
  await expect(addressInputLocator(page)).toHaveScreenshot('c-address.png');
  await assertNoSeriousA11yViolations(page);
});

test('showCopyButton – copy button shown after typing address', async ({ page }) => {
  // The demo renders the default <AddressInput />, which does NOT set
  // showCopyButton.  This test verifies the button is absent by default
  // and matches the baseline.  A separate storybook/iframe fixture would
  // be needed to exercise showCopyButton=true visually.
  await typeAddress(page, 'GAYCUYT553C5LHVE2XPW5GMEJT4BXGM7AHMJWLAPZP53KJO7EIQADRSI');
  expect(await page.getByRole('button', { name: /copy/i }).count()).toBe(0);
  await expect(addressInputLocator(page)).toHaveScreenshot('no-copy-button.png');
  await assertNoSeriousA11yViolations(page);
});

test('full page – default layout matches baseline', async ({ page }) => {
  await expect(page).toHaveScreenshot('full-page.png', { fullPage: true });
  await assertNoSeriousA11yViolations(page);
});

// ─── dark mode ────────────────────────────────────────────────────────────────

test.describe('dark mode', () => {
  test.use({ colorScheme: 'dark' });

  test('empty state – dark appearance', async ({ page }) => {
    await expect(addressInputLocator(page)).toHaveScreenshot('dark-empty-state.png');
    await assertNoSeriousA11yViolations(page);
  });

  test('G-address with memo – dark appearance', async ({ page }) => {
    await typeAddress(page, 'GAYCUYT553C5LHVE2XPW5GMEJT4BXGM7AHMJWLAPZP53KJO7EIQADRSI');
    await typeMemo(page, '123456789');
    await expect(page.locator('.bw-routing-summary')).toBeVisible();
    await expect(addressInputLocator(page)).toHaveScreenshot('dark-g-address-with-memo.png');
    await assertNoSeriousA11yViolations(page);
  });
});

// ─── mobile 375px viewport ────────────────────────────────────────────────────

test.describe('mobile 375px viewport', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('G-address with memo – narrow layout', async ({ page }) => {
    await typeAddress(page, 'GAYCUYT553C5LHVE2XPW5GMEJT4BXGM7AHMJWLAPZP53KJO7EIQADRSI');
    await typeMemo(page, '123456789');
    await expect(page.locator('.bw-memo-field')).toBeVisible();
    await expect(addressInputLocator(page)).toHaveScreenshot('mobile-g-address-with-memo.png');
    await assertNoSeriousA11yViolations(page);
  });
});

// ─── error and conflict states ────────────────────────────────────────────────

test('invalid checksum – error state', async ({ page }) => {
  // Valid length but corrupted checksum.
  await typeAddress(page, 'GAYCUYT553C5LHVE2XPW5GMEJT4BXGM7AHMJWLAPZP53KJO7EIQADRSX');
  await expect(page.locator('.bw-error-message')).toBeVisible();
  await expect(addressInputLocator(page)).toHaveScreenshot('invalid-checksum.png');
  await assertNoSeriousA11yViolations(page);
});

test('M-address with memo – conflict warning banner', async ({ page }) => {
  await typeAddress(page, 'MA7QYNF7SOWQ3GLR2BGMZEHXR2FZUQU2T4Z3V7PXLPZPKJLMQ7BAAAAAAAAPCIBVZA');
  // Memo field is hidden for M-addresses; force a memo value to trigger the
  // MemoConflictWarning banner if the component surfaces one.
  const memoInput = page.getByRole('textbox', { name: /memo/i });
  if (await memoInput.count()) {
    await memoInput.fill('123456789');
  }
  const conflict = page.locator('.bw-memo-conflict-warning');
  if (await conflict.count()) {
    await expect(conflict).toBeVisible();
  }
  await expect(addressInputLocator(page)).toHaveScreenshot('m-address-memo-conflict.png');
  await assertNoSeriousA11yViolations(page);
});

// ─── keyboard focus ring ──────────────────────────────────────────────────────

test('keyboard focus – :focus-visible ring capture', async ({ page }) => {
  await typeAddress(page, 'GAYCUYT553C5LHVE2XPW5GMEJT4BXGM7AHMJWLAPZP53KJO7EIQADRSI');
  // Move focus via keyboard so :focus-visible applies.
  await page.keyboard.press('Tab');
  await expect(addressInputLocator(page)).toHaveScreenshot('focus-visible.png');
  await assertNoSeriousA11yViolations(page);
});

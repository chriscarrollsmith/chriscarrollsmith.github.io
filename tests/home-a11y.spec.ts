import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Home page accessibility and interactions', () => {
  test('has no WCAG 2.0 A/AA violations across all spreads', async ({ page }) => {
    await page.goto('/');
    await page.locator('#community .events-list li').first().waitFor({ state: 'visible' });

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    expect(results.violations, 'Axe-core violations on home page').toEqual([]);
  });

  test('allows switching stages in the excel-grapher / SovTech pipeline', async ({ page }) => {
    await page.goto('/');

    const pythonTab = page.locator('#pipeline-tab-python');
    await pythonTab.click();
    await expect(pythonTab).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#pipeline-panel-python')).toContainText(/def debt_to_gdp_ratio/);

    const sovtechTab = page.locator('#pipeline-tab-sovtech');
    await sovtechTab.click();
    await expect(sovtechTab).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#pipeline-panel-sovtech')).toContainText(/Baseline 2027/);
  });
});

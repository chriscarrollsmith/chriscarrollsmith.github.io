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

  test('tracks the illustrated calculation on scroll and keyboard navigation', async ({ page }) => {
    await page.goto('/#sovtech');
    const current = page.locator('#sovtech nav [aria-current="step"]');
    await expect(current).toHaveText(/Extract formulas/);

    for (const id of ['visualize', 'emulate']) {
      await page.locator(`#${id}`).evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
      await expect(current).toHaveAttribute('href', `#${id}`);
      await expect(page.locator(`#${id} .layer`)).toHaveCSS('opacity', '1');
      await expect(page.locator(`#${id} svg`)).toBeInViewport({ ratio: 1 });
    }

    await page.getByRole('link', { name: /Transpile to Python/ }).press('Enter');
    await expect(current).toHaveAttribute('href', '#transpile');
    await expect(page.getByRole('img', { name: /Python example/ })).toBeInViewport({ ratio: 1 });
  });

  test('pins the illustration and caption until the story ends', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 680 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#visualize');
    const layer = page.locator('#visualize .layer');
    await expect(layer).toHaveCSS('opacity', '1');
    await expect(layer).toHaveCSS('transition-duration', '0s');
    await expect(page.locator('#extract .layer')).toHaveCSS('opacity', '0');
    await expect(page.locator('#sovtech .sources')).toBeInViewport({ ratio: 1 });

    const positions = () => layer.locator('svg, figcaption').evaluateAll(
      elements => elements.map(el => Math.round(el.getBoundingClientRect().top))
    );
    const pinned = await positions();
    await page.evaluate(() => window.scrollBy({ top: 100, behavior: 'instant' }));
    expect(await positions()).toEqual(pinned);

    await page.locator('#ideas').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
    await expect(page.locator('#transpile svg')).not.toBeInViewport();
    await expect(page.locator('#grapher-title')).not.toBeInViewport();
  });

  test('keeps every step readable without motion on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#sovtech');
    const figures = page.locator('#sovtech figure');
    await expect(figures).toHaveCount(4);
    for (const figure of await figures.all()) {
      await expect(figure.getByRole('heading')).toBeVisible();
      const image = figure.getByRole('img');
      await expect(image).toHaveAccessibleName(/.+/);
      await expect(image).toHaveCSS('animation-name', 'none');
      await image.scrollIntoViewIfNeeded();
      await expect(image).toBeInViewport({ ratio: 1 });
    }
  });
});

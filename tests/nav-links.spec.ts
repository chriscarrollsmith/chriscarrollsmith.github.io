import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/**
 * Navigation Link Tests
 *
 * Tests navigation functionality by:
 * 1. Discovering all on-site nav links
 * 2. Clicking each link
 * 3. Verifying correct navigation using URL, content, and ARIA attributes
 */

interface NavItem {
  text: string;
  href: string;
  targetUrl: string;
  targetHash: string | null;
  verifyContent: (page: Page) => Promise<void>;
}

test.describe('Navigation Links', () => {
  // Expected navigation structure with verification signals
  const expectedNavItems: NavItem[] = [
    {
      text: 'Company',
      href: '/#company',
      targetUrl: '/',
      targetHash: '#company',
      verifyContent: async (page) => {
        await expect(page.locator('#company')).toBeVisible();
        await expect(page.locator('#company')).toContainText(/promptly technologies/i);
      }
    },
    {
      text: 'SovTech',
      href: '/#sovtech',
      targetUrl: '/',
      targetHash: '#sovtech',
      verifyContent: async (page) => {
        await expect(page.locator('#sovtech')).toBeVisible();
        await expect(page.locator('#sovtech')).toContainText(/excel-grapher/i);
      }
    },
    {
      text: 'Ideas',
      href: '/#ideas',
      targetUrl: '/',
      targetHash: '#ideas',
      verifyContent: async (page) => {
        await expect(page.locator('#ideas')).toBeVisible();
        await expect(page.locator('#ideas')).toContainText(/stochastic parrots/i);
      }
    },
    {
      text: 'Community',
      href: '/#community',
      targetUrl: '/',
      targetHash: '#community',
      verifyContent: async (page) => {
        await expect(page.locator('#community')).toBeVisible();
        await expect(page.locator('#community .events-list li').first()).toBeVisible();
      }
    },
    {
      text: 'Contact',
      href: '/#contact',
      targetUrl: '/',
      targetHash: '#contact',
      verifyContent: async (page) => {
        await expect(page.locator('#contact')).toBeVisible();
        await expect(page.locator('#contact form')).toBeVisible();
      }
    },
    {
      text: 'CV',
      href: '/cv',
      targetUrl: '/cv',
      targetHash: null,
      verifyContent: async (page) => {
        await expect(page.locator('.cv-container h1')).toContainText(/curriculum vitae/i);
        // CV page should have education, publications, presentations, and awards sections
        await expect(page.locator('.education-list')).toBeVisible();
        await expect(page.locator('.publications-list')).toBeVisible();
      }
    },
    {
      text: 'Blog',
      href: '/blog',
      targetUrl: '/blog',
      targetHash: null,
      verifyContent: async (page) => {
        await expect(page.locator('.blog-container h1')).toContainText(/blog/i);
        // Blog page should have blog posts or a "no posts" message
        const hasContent = await page.locator('body').textContent();
        expect(hasContent).toBeTruthy();
      }
    }
  ];

  test('should discover all expected nav links', async ({ page }) => {
    await page.goto('/');

    // Find the header/nav element
    const header = page.locator('#header');
    await expect(header).toBeVisible();
    await expect(header.locator('.header-brand')).toBeVisible();

    // Primary destinations live in the nav landmark (brand is separate)
    const nav = header.locator('#primary-nav');
    const navLinks = await nav.locator('a').all();

    // Should have all expected nav items
    expect(navLinks.length).toBe(expectedNavItems.length);

    // Verify each expected link exists
    for (const expected of expectedNavItems) {
      const link = nav.locator(`a:has-text("${expected.text}")`);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', expected.href);
    }
  });

  test('should navigate to each section from home page', async ({ page }) => {
    for (const navItem of expectedNavItems) {
      // Start fresh from home page for each test
      await page.goto('/');

      // Find and click the nav link
      const link = page.locator('#primary-nav').locator(`a:has-text("${navItem.text}")`);
      await expect(link).toBeVisible();

      // Click the link
      await link.click();

      // Wait for navigation to complete
      await page.waitForLoadState('networkidle');

      // Verify URL
      const currentUrl = new URL(page.url());
      expect(currentUrl.pathname).toBe(navItem.targetUrl);
      if (navItem.targetHash) {
        expect(currentUrl.hash).toBe(navItem.targetHash);
      }

      // Verify content is visible
      await navItem.verifyContent(page);

      // Additional check: verify the target element is in viewport
      // (important for hash navigation)
      if (navItem.targetHash) {
        const targetElement = page.locator(navItem.targetHash);
        await expect(targetElement).toBeInViewport();
      }
    }
  });

  test('should navigate to sections from blog page', async ({ page }) => {
    // Test navigation from a different page (blog) back to home sections
    const hashNavItems = expectedNavItems.filter(
      (item): item is NavItem & { targetHash: string } => item.targetHash !== null
    );

    for (const navItem of hashNavItems) {
      // Start from blog page
      await page.goto('/blog');

      // Click the nav link
      const link = page.locator('#primary-nav').locator(`a:has-text("${navItem.text}")`);
      await expect(link).toBeVisible();
      await link.click();

      // Wait for navigation
      await page.waitForLoadState('networkidle');

      // Verify we're on the home page with correct hash
      const currentUrl = new URL(page.url());
      expect(currentUrl.pathname).toBe('/');
      expect(currentUrl.hash).toBe(navItem.targetHash);

      // Verify content
      await navItem.verifyContent(page);

      // Verify element is in viewport (browser should have scrolled to it)
      // NOTE: We do NOT call scrollIntoViewIfNeeded() here - that would mask
      // the bug where hash navigation doesn't actually scroll the element
      const targetElement = page.locator(navItem.targetHash);
      await expect(targetElement).toBeInViewport();
    }
  });

  test('should navigate to sections from CV page', async ({ page }) => {
    // Test navigation from the CV page back to home sections
    const hashNavItems = expectedNavItems.filter(
      (item): item is NavItem & { targetHash: string } => item.targetHash !== null
    );

    for (const navItem of hashNavItems) {
      // Start from CV page
      await page.goto('/cv');

      // Click the nav link
      const link = page.locator('#primary-nav').locator(`a:has-text("${navItem.text}")`);
      await expect(link).toBeVisible();
      await link.click();

      // Wait for navigation
      await page.waitForLoadState('networkidle');

      // Verify we're on the home page with correct hash
      const currentUrl = new URL(page.url());
      expect(currentUrl.pathname).toBe('/');
      expect(currentUrl.hash).toBe(navItem.targetHash);

      // Verify content
      await navItem.verifyContent(page);

      // Verify element is in viewport (browser should have scrolled to it)
      // NOTE: We do NOT call scrollIntoViewIfNeeded() here - that would mask
      // the bug where hash navigation doesn't actually scroll the element
      const targetElement = page.locator(navItem.targetHash);
      await expect(targetElement).toBeInViewport();
    }
  });

  test('should maintain header visibility and styling on all pages', async ({ page }) => {
    for (const navItem of expectedNavItems) {
      await page.goto('/');

      // Navigate to the section/page
      const link = page.locator('#primary-nav').locator(`a:has-text("${navItem.text}")`);
      await link.click();
      await page.waitForLoadState('networkidle');

      // Verify header is still visible
      const header = page.locator('#header');
      await expect(header).toBeVisible();
      await expect(header.locator('.header-brand')).toBeVisible();
      await expect(header.locator('.header-progress')).toBeAttached();

      // Verify all nav links are still present and visible (desktop viewport)
      const nav = header.locator('#primary-nav');
      for (const expectedItem of expectedNavItems) {
        const navLink = nav.locator(`a:has-text("${expectedItem.text}")`);
        await expect(navLink).toBeVisible();
      }

      // Check that the header has proper ARIA structure
      const headerLinks = await header.locator('a').all();
      for (const link of headerLinks) {
        // Each link should be keyboard accessible
        const href = await link.getAttribute('href');
        expect(href).toBeTruthy();
        // Links should be focusable (no tabindex=-1)
        const tabindex = await link.getAttribute('tabindex');
        if (tabindex !== null) {
          expect(parseInt(tabindex)).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  test('should highlight active page in navigation', async ({ page }) => {
    // Test that the blog link has active styling when on blog page
    await page.goto('/blog');

    const blogLink = page.locator('#primary-nav').locator('a:has-text("Blog")');

    // Check if it has an active class
    const classes = await blogLink.getAttribute('class');
    if (classes) {
      expect(classes).toContain('active');
    }
    await expect(blogLink).toHaveAttribute('aria-current', 'page');
  });

  test('should collapse navigation behind a menu toggle on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/');

    const header = page.locator('#header');
    const toggle = header.locator('.header-toggle');
    const nav = header.locator('#primary-nav');
    const companyLink = nav.locator('a:has-text("Company")');

    await expect(toggle).toBeVisible();
    await expect(companyLink).toBeHidden();

    // Single-row bar should not dwarf the viewport
    const headerBox = await header.boundingBox();
    expect(headerBox).not.toBeNull();
    expect(headerBox!.height).toBeLessThan(80);

    await toggle.click();
    await expect(header).toHaveClass(/is-open/);
    await expect(companyLink).toBeVisible();

    await companyLink.click();
    await expect(header).not.toHaveClass(/is-open/);
    await expect(page.locator('#company')).toBeInViewport();
  });

  test('should support keyboard navigation', async ({ page }) => {
    await page.goto('/');

    // Tab through nav links
    await page.keyboard.press('Tab');

    const header = page.locator('#header');
    const firstLink = header.locator('a').first();

    // First link should be focusable
    await firstLink.focus();
    await expect(firstLink).toBeFocused();

    // Should be able to activate with Enter
    await page.keyboard.press('Enter');
    await page.waitForLoadState('networkidle');

    // Should have navigated (we don't know which link was first,
    // but the header should still be visible)
    await expect(header).toBeVisible();
  });
});

import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import eventsJSON from '../src/data/events.json' with { type: 'json' };
import type { EventItem } from '../src/types/data';
import { buildDisplayEvents, formatEventDate, parseEvent } from '../src/utils/events';

const PAGE_SIZE = 3;
const PINNED_DATE = new Date(2025, 9, 28, 12, 0, 0); // Oct 28, 2025 (mix of upcoming & past)

const expectedOrdered = buildDisplayEvents(
  (eventsJSON as EventItem[]).map(parseEvent),
  PINNED_DATE
);
const totalEvents = expectedOrdered.length;
const totalPages = Math.ceil(totalEvents / PAGE_SIZE);
const firstPastIndex = expectedOrdered.findIndex(e => e.status === 'past');
const boundaryPage = Math.floor(firstPastIndex / PAGE_SIZE);

test.describe('Events widget', () => {
  test('orders upcoming ascending then past descending, displays years and tags, and paginates without repeats', async ({
    page,
  }) => {
    await page.clock.install({ time: PINNED_DATE });

    await page.goto('/');
    const eventsSection = page.locator('#community');
    await eventsSection.locator('.events-list li').first().waitFor({ state: 'visible' });

    const items = eventsSection.locator('.events-item');
    const prevButton = eventsSection.getByRole('button', { name: 'Show previous events' });
    const nextButton = eventsSection.getByRole('button', { name: 'Show next events' });
    const dots = eventsSection.locator('.events-dot');

    // Page 1: soonest upcoming events first
    await expect(items).toHaveCount(PAGE_SIZE);
    await expect(prevButton).toBeDisabled();
    await expect(nextButton).toBeEnabled();
    await expect(eventsSection.locator('.events-count')).toHaveText(`Showing 1–${PAGE_SIZE} of ${totalEvents}`);
    await expect(dots).toHaveCount(totalPages);

    for (let i = 0; i < PAGE_SIZE; i++) {
      await expect(items.nth(i).locator('.events-item-date')).toHaveText(
        formatEventDate(expectedOrdered[i])
      );
      await expect(items.nth(i).locator('.events-badge--upcoming')).toHaveText('Upcoming');
    }

    // Jump to boundary page where upcoming transitions to most recent past
    await dots.nth(boundaryPage).click();
    const boundaryStart = boundaryPage * PAGE_SIZE;
    const boundarySlice = expectedOrdered.slice(boundaryStart, boundaryStart + PAGE_SIZE);
    await expect(items).toHaveCount(boundarySlice.length);

    for (let i = 0; i < boundarySlice.length; i++) {
      const expected = boundarySlice[i];
      await expect(items.nth(i).locator('.events-item-date')).toHaveText(formatEventDate(expected));
      const badgeClass =
        expected.status === 'past' ? '.events-badge--past' : '.events-badge--upcoming';
      const badgeText = expected.status === 'past' ? 'Past' : 'Upcoming';
      await expect(items.nth(i).locator(badgeClass)).toHaveText(badgeText);
    }

    // Jump via final page dot: verify no repeated items on last page
    await dots.last().click();
    const lastPageStart = (totalPages - 1) * PAGE_SIZE;
    const lastSlice = expectedOrdered.slice(lastPageStart);
    const expectedLastCount =
      lastSlice.length === 1
        ? `Showing ${totalEvents} of ${totalEvents}`
        : `Showing ${lastPageStart + 1}–${totalEvents} of ${totalEvents}`;

    await expect(eventsSection.locator('.events-count')).toHaveText(expectedLastCount);
    await expect(items).toHaveCount(lastSlice.length);
    await expect(items.last().locator('.events-item-date')).toHaveText(
      formatEventDate(expectedOrdered[totalEvents - 1])
    );
    await expect(items.last().locator('.events-badge--past')).toHaveText('Past');
    await expect(nextButton).toBeDisabled();
    await expect(prevButton).toBeEnabled();
  });

  test('has no Axe-core accessibility or contrast violations for upcoming and past cards', async ({
    page,
  }) => {
    await page.clock.install({ time: PINNED_DATE });

    await page.goto('/');
    const eventsSection = page.locator('#community');
    await eventsSection.locator('.events-list li').first().waitFor({ state: 'visible' });

    // Check upcoming cards (last upcoming page, which includes the hybrid workshop too)
    const lastUpcomingPage = Math.floor((firstPastIndex - 1) / PAGE_SIZE);
    await eventsSection.locator('.events-dot').nth(lastUpcomingPage).click();
    await expect(eventsSection.locator('.events-badge--upcoming').first()).toBeVisible();

    const upcomingResults = await new AxeBuilder({ page })
      .include('#community')
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(upcomingResults.violations, 'Axe-core violations on upcoming events page').toEqual([]);

    // Check past cards
    await eventsSection.locator('.events-dot').nth(boundaryPage).click();
    await expect(eventsSection.locator('.events-badge--past').first()).toBeVisible();

    const pastResults = await new AxeBuilder({ page })
      .include('#community')
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(pastResults.violations, 'Axe-core violations on past events page').toEqual([]);
  });
});

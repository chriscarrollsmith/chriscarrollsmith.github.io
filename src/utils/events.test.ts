import { describe, expect, it } from 'vitest';
import type { EventItem } from '../types/data';
import {
  buildDisplayEvents,
  formatEventDate,
  formatTimeWindow,
  paginateEvents,
  parseEvent,
} from './events';

describe('events utilities', () => {
  const sampleItems: EventItem[] = [
    { title: 'Oldest past', start: '2024-10-24T18:00:00', end: '2024-10-24T20:00:00' },
    { title: 'Upcoming later', start: '2027-03-15' },
    { title: 'Recent past', start: '2026-10-24' },
    { title: 'Today session', start: '2026-12-18T17:00:00', end: '2026-12-18T18:30:00' },
    { title: 'Middle past', start: '2025-11-01' },
    { title: 'Upcoming soon', start: '2027-01-10T18:00:00', end: '2027-01-10T19:30:00' },
  ];

  const now = new Date(2026, 11, 18, 12, 0, 0); // Dec 18, 2026 12:00 local

  it('orders today and upcoming ascending, then past descending (most recent first)', () => {
    const parsed = sampleItems.map(parseEvent);
    const ordered = buildDisplayEvents(parsed, now);

    expect(ordered.map(e => [e.title, e.status])).toEqual([
      ['Today session', 'today'],
      ['Upcoming soon', 'upcoming'],
      ['Upcoming later', 'upcoming'],
      ['Recent past', 'past'],
      ['Middle past', 'past'],
      ['Oldest past', 'past'],
    ]);
  });

  it('formats event dates with the full year', () => {
    const event = parseEvent({ title: 'DevFest', start: '2026-10-24' });
    expect(formatEventDate(event)).toBe('Sat, Oct 24, 2026');
  });

  it('omits time window for single-day date-only events instead of defaulting to All day', () => {
    const dateOnly = parseEvent({ title: 'DevFest', start: '2026-10-24' });
    expect(formatTimeWindow(dateOnly)).toBeNull();
  });

  it('includes year in multi-day time window only when end year differs', () => {
    const sameYear = parseEvent({ title: 'Conf', start: '2026-10-24', end: '2026-10-26' });
    const crossYear = parseEvent({ title: 'Winter', start: '2026-12-30', end: '2027-01-02' });

    expect(formatTimeWindow(sameYear)).toBe('Through Mon, Oct 26');
    expect(formatTimeWindow(crossYear)).toBe('Through Sat, Jan 2, 2027');
  });

  it('paginates without repeating items on an odd final page', () => {
    const items = ['a', 'b', 'c', 'd', 'e'];

    const page0 = paginateEvents(items, 0, 2);
    expect(page0.visibleItems).toEqual(['a', 'b']);
    expect(page0.showingStart).toBe(1);
    expect(page0.showingEnd).toBe(2);
    expect(page0.totalPages).toBe(3);

    const lastPage = paginateEvents(items, 2, 2);
    expect(lastPage.visibleItems).toEqual(['e']);
    expect(lastPage.showingStart).toBe(5);
    expect(lastPage.showingEnd).toBe(5);
  });
});

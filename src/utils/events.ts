import {
  compareAsc,
  compareDesc,
  format,
  isBefore,
  isSameDay,
  parseISO,
  startOfDay,
} from 'date-fns';
import type { EventItem } from '../types/data';

export type EventStatus = 'past' | 'upcoming' | 'today';

export type BaseEvent = EventItem & {
  startDate: Date;
  endDate?: Date;
  isAllDay: boolean;
};

export type DisplayEvent = BaseEvent & {
  status: EventStatus;
};

export const parseEvent = (event: EventItem): BaseEvent => {
  const startDate = parseISO(event.start);
  const endDate = event.end ? parseISO(event.end) : undefined;
  const isAllDay = !event.start.includes('T');

  return {
    ...event,
    startDate,
    endDate,
    isAllDay,
  };
};

export const getEventStatus = (event: BaseEvent, now: Date): EventStatus => {
  const todayStart = startOfDay(now);
  const eventStartDay = startOfDay(event.startDate);

  if (isSameDay(event.startDate, now)) {
    return 'today';
  }

  if (event.endDate) {
    const eventEndDay = startOfDay(event.endDate);
    if (!isBefore(todayStart, eventStartDay) && !isBefore(eventEndDay, todayStart)) {
      return 'today';
    }
  }

  const isPast = event.isAllDay
    ? isBefore(eventStartDay, todayStart)
    : isBefore(event.startDate, now);

  return isPast ? 'past' : 'upcoming';
};

/**
 * Orders events as:
 * 1. Today & upcoming events ascending (soonest first, then later).
 * 2. Past events descending (most recent first, then progressively older).
 */
export const buildDisplayEvents = (events: BaseEvent[], now: Date): DisplayEvent[] => {
  const withStatus: DisplayEvent[] = events.map(event => ({
    ...event,
    status: getEventStatus(event, now),
  }));

  const upcomingOrToday = withStatus
    .filter(event => event.status !== 'past')
    .sort((a, b) => compareAsc(a.startDate, b.startDate));

  const past = withStatus
    .filter(event => event.status === 'past')
    .sort((a, b) => compareDesc(a.startDate, b.startDate));

  return [...upcomingOrToday, ...past];
};

export const formatEventDate = (event: BaseEvent): string =>
  format(event.startDate, 'EEE, MMM d, yyyy');

export const formatTimeWindow = (event: BaseEvent): string | null => {
  if (event.isAllDay) {
    if (event.endDate && !isSameDay(event.startDate, event.endDate)) {
      const pattern =
        event.endDate.getFullYear() !== event.startDate.getFullYear()
          ? 'EEE, MMM d, yyyy'
          : 'EEE, MMM d';
      return `Through ${format(event.endDate, pattern)}`;
    }
    return null;
  }

  if (event.endDate && isSameDay(event.startDate, event.endDate)) {
    return `${format(event.startDate, 'p')} – ${format(event.endDate, 'p')}`;
  }

  if (event.endDate) {
    const pattern =
      event.endDate.getFullYear() !== event.startDate.getFullYear()
        ? 'EEE, MMM d, yyyy p'
        : 'EEE, MMM d p';
    return `${format(event.startDate, 'p')} → ${format(event.endDate, pattern)}`;
  }

  return format(event.startDate, 'p');
};

export const paginateEvents = <T,>(
  items: T[],
  page: number,
  pageSize: number
): {
  page: number;
  totalPages: number;
  visibleItems: T[];
  showingStart: number;
  showingEnd: number;
} => {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const clampedPage = Math.min(Math.max(page, 0), totalPages - 1);
  const startIndex = clampedPage * pageSize;
  const visibleItems = items.slice(startIndex, startIndex + pageSize);
  const showingStart = totalItems === 0 ? 0 : startIndex + 1;
  const showingEnd = Math.min(startIndex + pageSize, totalItems);

  return {
    page: clampedPage,
    totalPages,
    visibleItems,
    showingStart,
    showingEnd,
  };
};

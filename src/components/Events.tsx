import { useMemo, useState } from 'react';
import eventsJSON from '../data/events.json';
import type { EventItem } from '../types/data';
import {
  buildDisplayEvents,
  formatEventDate,
  formatTimeWindow,
  paginateEvents,
  parseEvent,
  type BaseEvent,
  type DisplayEvent,
} from '../utils/events';

const typedEvents = eventsJSON as EventItem[];
const parsedEvents: BaseEvent[] = typedEvents.map(parseEvent);
const PAGE_SIZE = 3;

const formatLabel: Record<string, string> = {
  'in-person': 'In-person',
  remote: 'Remote',
  hybrid: 'Hybrid',
};

const Events: React.FC = () => {
  const [now] = useState(() => new Date());
  const events = useMemo(() => buildDisplayEvents(parsedEvents, now), [now]);
  const [page, setPage] = useState(0);

  const totalEvents = events.length;
  const hasEvents = totalEvents > 0;
  const {
    page: currentPage,
    totalPages,
    visibleItems: visibleEvents,
    showingStart,
    showingEnd,
  } = paginateEvents(events, page, PAGE_SIZE);

  const canGoPrevious = currentPage > 0;
  const canGoNext = currentPage < totalPages - 1;

  const countLabel =
    showingStart === showingEnd
      ? `Showing ${showingStart} of ${totalEvents}`
      : `Showing ${showingStart}–${showingEnd} of ${totalEvents}`;

  const handlePrevious = () => {
    if (canGoPrevious) {
      setPage((prev) => Math.max(prev - 1, 0));
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      setPage((prev) => Math.min(prev + 1, totalPages - 1));
    }
  };

  return (
    <div className="events-card">
      <div className="events-header-row">
        <h3 className="events-list-heading">Talks, Workshops &amp; Civic Sessions</h3>
        {hasEvents && <p className="events-count">{countLabel}</p>}
      </div>

      {!hasEvents && (
        <p className="events-empty">
          No events to show right now—check back soon or say hi on social media.
        </p>
      )}

      {hasEvents && (
        <>
          <ul className="events-list">
            {visibleEvents.map((event) => (
              <EventRow key={`${event.title}-${event.start}`} event={event} />
            ))}
          </ul>

          {totalPages > 1 && (
            <div className="events-controls">
              <button
                type="button"
                className="events-button"
                onClick={handlePrevious}
                disabled={!canGoPrevious}
                aria-label="Show previous events"
              >
                ← Newer
              </button>
              <div className="events-pagination-status">
                <div className="events-dots" role="group" aria-label="Event pages">
                  {Array.from({ length: totalPages }, (_, index) => {
                    const isActive = index === currentPage;
                    return (
                      <button
                        key={index}
                        type="button"
                        className={`events-dot ${isActive ? 'events-dot--active' : ''}`}
                        onClick={() => setPage(index)}
                        aria-label={`Page ${index + 1} of ${totalPages}`}
                        aria-current={isActive ? 'page' : undefined}
                      />
                    );
                  })}
                </div>
              </div>
              <button
                type="button"
                className="events-button"
                onClick={handleNext}
                disabled={!canGoNext}
                aria-label="Show next events"
              >
                Earlier →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

type EventRowProps = {
  event: DisplayEvent;
};

const EventRow: React.FC<EventRowProps> = ({ event }) => {
  const badgeLabel =
    event.status === 'past' ? 'Past' : event.status === 'today' ? 'Today' : 'Upcoming';
  const badgeClass = `events-badge events-badge--${event.status}`;
  const dateLabel = formatEventDate(event);
  const timeLabel = formatTimeWindow(event);

  return (
    <li className={`events-item ${event.status === 'past' ? 'events-item--past' : 'events-item--upcoming'}`}>
      <div>
        <p className="events-item-date">{dateLabel}</p>
        {timeLabel && <p className="events-item-time">{timeLabel}</p>}
      </div>

      <div>
        <div className="events-badges">
          <span className={badgeClass}>
            {event.status !== 'past' && <span className="events-badge-dot" aria-hidden="true" />}
            {badgeLabel}
          </span>
          {event.format && (
            <span className={`events-badge events-badge--format events-badge--${event.format}`}>
              {formatLabel[event.format]}
            </span>
          )}
        </div>
        <p className="events-item-title">{event.title}</p>
        {event.location && <p className="events-item-location">{event.location}</p>}
        {(event.eventUrl ||
          event.meetingUrl ||
          event.videoUrl ||
          event.slidesUrl ||
          event.codeUrl ||
          (event.links && event.links.length > 0)) && (
          <div className="events-meta">
            {event.eventUrl && (
              <a className="events-link" href={event.eventUrl} target="_blank" rel="noreferrer">
                Event details
              </a>
            )}
            {event.meetingUrl && (
              <a className="events-link" href={event.meetingUrl} target="_blank" rel="noreferrer">
                Join meeting
              </a>
            )}
            {event.videoUrl && (
              <a className="events-link" href={event.videoUrl} target="_blank" rel="noreferrer">
                Video
              </a>
            )}
            {event.slidesUrl && (
              <a className="events-link" href={event.slidesUrl} target="_blank" rel="noreferrer">
                Slides
              </a>
            )}
            {event.codeUrl && (
              <a className="events-link" href={event.codeUrl} target="_blank" rel="noreferrer">
                Code
              </a>
            )}
            {event.links?.map((link) => (
              <a
                key={`${link.label}-${link.url}`}
                className="events-link"
                href={link.url}
                target="_blank"
                rel="noreferrer"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </li>
  );
};

export default Events;

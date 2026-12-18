import { useMemo, useState } from 'react';
import eventsJSON from '../data/events.json';
import heroData from '../data/heroimages.json';
import type { EventItem, HeroImage } from '../types/data';
import {
  buildDisplayEvents,
  formatEventDate,
  formatTimeWindow,
  paginateEvents,
  parseEvent,
  type BaseEvent,
  type DisplayEvent,
} from '../utils/events';
import './Events.css';

const typedHeroData = heroData as HeroImage[];
const typedEvents = eventsJSON as EventItem[];

const PAGE_SIZE = 2;

const parsedEvents: BaseEvent[] = typedEvents.map(parseEvent);

const Events: React.FC = () => {
  const hero = typedHeroData.find(h => h.name === 'events');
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
      setPage(prev => Math.max(prev - 1, 0));
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      setPage(prev => Math.min(prev + 1, totalPages - 1));
    }
  };

  return (
    <section className={`hero ${hero?.src ? hero.shade : hero?.shade === 'dark' ? 'black' : 'white'}`} id="events">
      {hero && (
        <>
          <img
            className="hero-bg"
            src={hero.src}
            alt={hero.alt}
          />
          <div className="hero-overlay" />
        </>
      )}
      <div className="hero-content">
        <div className="events-content">
          <header className="events-header">
            <h2>Events</h2>
            <p className="events-subhead">
              Workshops, talks, and community sessions about AI workflows and tooling.
            </p>
          </header>

          {!hasEvents && (
            <p className="events-empty">
              No events to show right now—check back soon or say hi on social media.
            </p>
          )}

          {hasEvents && (
            <>
              <ul className="events-list">
                {visibleEvents.map(event => (
                  <EventRow key={`${event.title}-${event.start}`} event={event} />
                ))}
              </ul>
              <div className="events-controls">
                <button
                  type="button"
                  className="events-button"
                  onClick={handlePrevious}
                  disabled={!canGoPrevious}
                  aria-label="Show previous events"
                >
                  ← Previous
                </button>
                <div className="events-pagination-status">
                  <p className="events-count">{countLabel}</p>
                  {totalPages > 1 && (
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
                  )}
                </div>
                <button
                  type="button"
                  className="events-button"
                  onClick={handleNext}
                  disabled={!canGoNext}
                  aria-label="Show next events"
                >
                  Next →
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

type EventRowProps = {
  event: DisplayEvent;
};

const formatLabel: Record<string, string> = {
  'in-person': 'In-person',
  'remote': 'Remote',
  'hybrid': 'Hybrid',
};

const EventRow: React.FC<EventRowProps> = ({ event }) => {
  const badgeLabel = event.status === 'past' ? 'Past' : event.status === 'today' ? 'Today' : 'Upcoming';
  const badgeClass = `events-badge events-badge--${event.status}`;
  const dateLabel = formatEventDate(event);
  const timeLabel = formatTimeWindow(event);

  return (
    <li className={`events-item ${event.status === 'past' ? 'events-item--past' : 'events-item--upcoming'}`}>
      <div className="events-item-top">
        <div>
          <p className="events-item-date">{dateLabel}</p>
          <p className="events-item-time">{timeLabel}</p>
        </div>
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
      </div>
      <p className="events-item-title">{event.title}</p>
      {event.location && (
        <p className="events-item-location">{event.location}</p>
      )}
      {(event.eventUrl || event.meetingUrl || event.videoUrl || event.slidesUrl || event.codeUrl || (event.links && event.links.length > 0)) && (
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
          {event.links?.map(link => (
            <a key={`${link.label}-${link.url}`} className="events-link" href={link.url} target="_blank" rel="noreferrer">
              {link.label}
            </a>
          ))}
        </div>
      )}
    </li>
  );
};

export default Events;

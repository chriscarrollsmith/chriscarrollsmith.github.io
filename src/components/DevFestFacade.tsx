import { useState } from 'react';

interface DevFestFacadeProps {
  videoId: string;
  posterSrc: string;
  title: string;
  eventLabel: string;
}

const DevFestFacade: React.FC<DevFestFacadeProps> = ({
  videoId,
  posterSrc,
  title,
  eventLabel,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);

  if (isLoaded) {
    return (
      <div className="home-video-frame">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      className="home-video-facade"
      onClick={() => setIsLoaded(true)}
      aria-label={`Play talk: ${title}`}
    >
      <img
        src={posterSrc}
        alt={`${eventLabel} — ${title}`}
        className="home-video-poster"
        width={1280}
        height={720}
        loading="lazy"
        decoding="async"
      />
      <span className="home-video-scrim" aria-hidden="true" />
      <span className="home-video-play" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
      <span className="home-video-meta">
        <span className="home-video-badge">{eventLabel}</span>
        <span className="home-video-cta">Watch keynote on YouTube</span>
      </span>
    </button>
  );
};

export default DevFestFacade;

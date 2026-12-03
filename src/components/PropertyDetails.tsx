import framesManifest from '../data/framesManifest.json';
import { STORY_BEATS } from '../data/storyBeats';
import type { Listing } from '../data/listing';

interface PropertyDetailsProps {
  listing: Listing;
  onJumpToProgress: (progress: number) => void;
}

/**
 * Plain-HTML listing details that do not depend on the scroll film.
 * Every room, price and contact detail stays readable even if the
 * walkthrough is skipped, disabled or never loads.
 */
export function PropertyDetails({ listing, onJumpToProgress }: PropertyDetailsProps) {
  const enquireMailto = `mailto:${listing.agent.email}?subject=${encodeURIComponent(
    `Viewing request — ${listing.title} (${listing.reference})`
  )}`;

  return (
    <section id="property-details" className="details-section" aria-label="Full listing details">
      <div className="details-inner">
        <header className="details-head">
          <span className="details-eyebrow">Full Listing Details</span>
          <h2 className="details-title">{listing.title}</h2>
          <p className="details-location">
            {listing.location} · {listing.neighborhood} · Ref {listing.reference}
          </p>
          <p className="details-lead">{listing.description}</p>
        </header>

        <dl className="details-specs">
          <div>
            <dt>Price</dt>
            <dd>{listing.price}</dd>
            <dd className="details-specs__note">{listing.priceNote}</dd>
          </div>
          <div>
            <dt>Bedrooms</dt>
            <dd>{listing.beds}</dd>
          </div>
          <div>
            <dt>Bathrooms</dt>
            <dd>{listing.baths}</dd>
          </div>
          <div>
            <dt>Internal area</dt>
            <dd>{listing.areaSqm} m²</dd>
          </div>
          <div>
            <dt>Plot</dt>
            <dd>{listing.plotSqm.toLocaleString()} m²</dd>
          </div>
          <div>
            <dt>Built</dt>
            <dd>
              {listing.yearBuilt} · {listing.tenure}
            </dd>
          </div>
        </dl>

        <div className="details-columns">
          <div className="details-roomspane">
            <h3 className="details-subhead">Rooms</h3>
            <ul className="details-rooms">
              {listing.rooms.map((room) => {
                const beat = STORY_BEATS.find((item) => item.id === room.id);
                return (
                  <li key={room.id} className="details-room">
                    <div className="details-room__head">
                      <span className="details-room__name">{room.name}</span>
                      <span className="details-room__dims">{room.dimensions}</span>
                    </div>
                    <p className="details-room__meta">
                      {room.orientation} · {room.materials}
                    </p>
                    <p className="details-room__summary">{room.summary}</p>
                    {beat && (
                      <button
                        type="button"
                        className="details-link"
                        onClick={() => onJumpToProgress((beat.start + beat.end) * 0.5)}
                      >
                        Replay this room →
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <aside id="enquire" className="details-side" aria-label="Viewings and enquiries">
            <h3 className="details-subhead">Viewings & enquiries</h3>

            <div className="agent-card">
              <span className="agent-card__avatar" aria-hidden="true">
                {listing.agent.initials}
              </span>
              <div className="agent-card__body">
                <span className="agent-card__name">{listing.agent.name}</span>
                <span className="agent-card__role">
                  {listing.agent.role} · responds {listing.agent.responseTime}
                </span>
              </div>
            </div>

            <div className="details-actions">
              <a className="btn btn--primary" href={enquireMailto}>
                Request a viewing
              </a>
              <a className="btn btn--ghost" href={`tel:${listing.agent.phone.replace(/\s/g, '')}`}>
                Call {listing.agent.phone}
              </a>
            </div>

            <p className="details-note">
              This section is plain HTML on purpose — the price, rooms and contact details stay
              available even if the scroll film is skipped or motion is disabled.
            </p>

            <h4 className="details-subhead details-subhead--small">Amenities</h4>
            <ul className="details-amenities">
              {listing.amenities.map((amenity) => (
                <li key={amenity}>{amenity}</li>
              ))}
            </ul>
          </aside>
        </div>

        <div className="details-chapters">
          <h3 className="details-subhead">Replay a chapter</h3>
          <div className="outro-grid">
            {STORY_BEATS.map((beat) => (
              <button
                key={beat.id}
                type="button"
                className="outro-card"
                onClick={() => onJumpToProgress((beat.start + beat.end) * 0.5)}
              >
                <div className="outro-card__top">
                  <span className="outro-card__num">{beat.chapter}</span>
                  <span className="outro-card__meta">{beat.metaValue}</span>
                </div>
                <h4 className="outro-card__title">{beat.label}</h4>
                <p className="outro-card__desc">{beat.title}</p>
                <span className="outro-card__action">Jump to section →</span>
              </button>
            ))}
          </div>
        </div>

        <div className="outro-footer">
          <button type="button" className="outro-replay" onClick={() => onJumpToProgress(0)}>
            Return to Entrance
          </button>
          <span className="outro-stats">
            {framesManifest.frameCount} WebP frames · {framesManifest.fps} fps ·{' '}
            {framesManifest.durationSeconds}s source film
          </span>
        </div>
      </div>
    </section>
  );
}

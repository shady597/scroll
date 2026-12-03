import type { Listing } from '../data/listing';

interface ListingBarProps {
  listing: Listing;
  visible: boolean;
  onViewDetails: () => void;
  onBookViewing: () => void;
}

/**
 * Slim always-on listing bar docked to the bottom edge. It sits below the
 * walkthrough visuals so it never covers the framed room, and collapses to
 * price + action on small screens.
 */
export function ListingBar({ listing, visible, onViewDetails, onBookViewing }: ListingBarProps) {
  return (
    <aside
      className={`listing-bar ${visible ? 'listing-bar--visible' : ''}`}
      aria-label="Listing summary"
      aria-hidden={!visible}
    >
      <div className="listing-bar__identity">
        <span className="listing-bar__name">{listing.title}</span>
        <span className="listing-bar__location">
          {listing.location} · Ref {listing.reference}
        </span>
      </div>

      <div className="listing-bar__specs">
        <span className="listing-bar__price">{listing.price}</span>
        <span className="listing-bar__spec">{listing.beds} bed</span>
        <span className="listing-bar__spec">{listing.baths} bath</span>
        <span className="listing-bar__spec">{listing.areaSqm} m²</span>
      </div>

      <div className="listing-bar__actions">
        <button type="button" className="listing-bar__ghost" onClick={onViewDetails}>
          Details
        </button>
        <button type="button" className="listing-bar__cta" onClick={onBookViewing}>
          Book a viewing
        </button>
      </div>
    </aside>
  );
}

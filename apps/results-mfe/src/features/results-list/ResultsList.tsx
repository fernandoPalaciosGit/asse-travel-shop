import type { FlightOffer } from '../../domain/FlightOffer';
import { formatPrice } from '../../domain/Price';
import { formatDuration } from '../../domain/Duration';

interface ResultsListProps {
  offers: ReadonlyArray<FlightOffer>;
  isLoading: boolean;
  isError: boolean;
}

function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  });
}

export function ResultsList({ offers, isLoading, isError }: ResultsListProps) {
  if (isLoading) {
    return (
      <div role="status" aria-live="polite">
        Loading flights...
      </div>
    );
  }

  if (isError) {
    return (
      <div role="alert">
        <p>Unable to load flights. Please try again.</p>
      </div>
    );
  }

  if (offers.length === 0) {
    return (
      <div role="status" aria-live="polite">
        <p>No flights found for your search. Try different dates or airports.</p>
      </div>
    );
  }

  return (
    <ul aria-label="Flight results">
      {offers.map((offer) => {
        const outbound = offer.itineraries[0];
        const firstSegment = outbound?.segments[0];
        const lastSegment = outbound?.segments[outbound.segments.length - 1];
        const stops = (outbound?.segments.length ?? 1) - 1;

        return (
          <li key={offer.id} style={{ border: '1px solid #ccc', margin: '8px 0', padding: '12px' }}>
            <div>
              <strong>{offer.airline.name}</strong>
              {offer.airline.logoUrl && (
                <img
                  src={offer.airline.logoUrl}
                  alt={`${offer.airline.name} logo`}
                  width={24}
                  height={24}
                />
              )}
            </div>
            <div>
              <span>
                {firstSegment ? formatTime(firstSegment.schedule.departAt) : '—'}
                {' → '}
                {lastSegment ? formatTime(lastSegment.schedule.arriveAt) : '—'}
              </span>
              <span> · {outbound ? formatDuration(outbound.durationMinutes) : '—'}</span>
              <span> · {stops === 0 ? 'Direct' : `${stops} stop${stops > 1 ? 's' : ''}`}</span>
            </div>
            <div>
              <strong>{formatPrice(offer.price)}</strong>
              <span> per total</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

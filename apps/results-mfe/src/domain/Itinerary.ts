import type { Segment } from './Segment';
import type { DurationMinutes } from './Duration';

export interface Itinerary {
  readonly segments: ReadonlyArray<Segment>;
  readonly durationMinutes: DurationMinutes;
}

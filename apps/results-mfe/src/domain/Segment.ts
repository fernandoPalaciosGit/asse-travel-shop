import type { Airport } from '@asse/shared-kernel';
import type { Schedule } from './Schedule';
import type { DurationMinutes } from './Duration';

export interface Segment {
  readonly origin: Airport;
  readonly destination: Airport;
  readonly flightNumber: string;
  readonly durationMinutes: DurationMinutes;
  readonly schedule: Schedule;
}

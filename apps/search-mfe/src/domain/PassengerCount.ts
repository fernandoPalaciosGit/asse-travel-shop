export interface PassengerCountData {
  readonly adults: number;
  readonly children: number;
  readonly infants: number;
}

export type PassengerCountError =
  | 'adults-must-be-at-least-1'
  | 'children-must-be-non-negative'
  | 'infants-must-be-non-negative';

export class PassengerCount {
  readonly adults: number;
  readonly children: number;
  readonly infants: number;

  private constructor(data: PassengerCountData) {
    this.adults = data.adults;
    this.children = data.children;
    this.infants = data.infants;
    Object.freeze(this);
  }

  static create(data: PassengerCountData):
    | { ok: true; value: PassengerCount }
    | { ok: false; errors: PassengerCountError[] } {
    const errors: PassengerCountError[] = [];

    if (data.adults < 1) errors.push('adults-must-be-at-least-1');
    if (data.children < 0) errors.push('children-must-be-non-negative');
    if (data.infants < 0) errors.push('infants-must-be-non-negative');

    if (errors.length > 0) return { ok: false, errors };
    return { ok: true, value: new PassengerCount(data) };
  }

  total(): number {
    return this.adults + this.children + this.infants;
  }
}

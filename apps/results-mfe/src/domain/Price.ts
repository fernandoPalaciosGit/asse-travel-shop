import type { Currency } from '@asse/shared-kernel';

export interface Price {
  readonly amount: number;
  readonly currency: Currency;
}

export function comparePrice(a: Price, b: Price): number {
  return a.amount - b.amount;
}

export function formatPrice(price: Price): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: price.currency,
    minimumFractionDigits: 2,
  }).format(price.amount);
}

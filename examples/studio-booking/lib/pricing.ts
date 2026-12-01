import type { Room } from './types.ts';

export const EVENING_SURCHARGE = 0.2;
export const MAX_HOURS = 8;

/** Price in cents. Sessions starting at 19:00 or later cost 20% more. */
export function quote(room: Room, startsAt: Date, hours: number): number {
  if (!Number.isInteger(hours) || hours < 1 || hours > MAX_HOURS) {
    throw new RangeError(`hours must be an integer between 1 and ${MAX_HOURS}`);
  }
  const base = room.hourlyRateCents * hours;
  const evening = startsAt.getHours() >= 19;
  return Math.round(evening ? base * (1 + EVENING_SURCHARGE) : base);
}

export function formatEuro(cents: number): string {
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(cents / 100);
}

import type { Booking, Customer, Room, Studio } from './types.ts';

// In-memory store so the example runs without a database.
// A real project would query the tables defined in db/migrations.
export const db = {
  studios: [
    { id: 1, slug: 'sala-nord', name: 'Sala Nord', city: 'Milano' },
    { id: 2, slug: 'officina-suono', name: 'Officina del Suono', city: 'Torino' },
  ] as Studio[],
  rooms: [
    { id: 1, studioId: 1, name: 'Sala A', hourlyRateCents: 1800, capacity: 5 },
    { id: 2, studioId: 1, name: 'Sala B (batteria)', hourlyRateCents: 2200, capacity: 4 },
    { id: 3, studioId: 2, name: 'Live room', hourlyRateCents: 3500, capacity: 8 },
  ] as Room[],
  customers: [{ id: 1, email: 'band@example.com', fullName: 'I Rumorosi' }] as Customer[],
  bookings: [] as Booking[],
};

export function nextId(rows: { id: number }[]): number {
  return rows.reduce((max, r) => Math.max(max, r.id), 0) + 1;
}

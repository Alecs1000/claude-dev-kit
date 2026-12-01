import { db, nextId } from '@/lib/db.ts';
import { quote } from '@/lib/pricing.ts';
import type { Booking } from '@/lib/types.ts';
import type { BookingInput } from '@/lib/validation.ts';

export class BookingConflictError extends Error {}

function overlaps(a: Booking, startsAt: Date, hours: number): boolean {
  const aStart = Date.parse(a.startsAt);
  const aEnd = aStart + a.hours * 3_600_000;
  const bStart = startsAt.getTime();
  const bEnd = bStart + hours * 3_600_000;
  return a.status !== 'cancelled' && aStart < bEnd && bStart < aEnd;
}

export function createBooking(input: BookingInput): { booking: Booking; priceCents: number } {
  const room = db.rooms.find((r) => r.id === input.roomId);
  if (!room) throw new Error(`room ${input.roomId} not found`);
  const startsAt = new Date(input.startsAt);
  if (db.bookings.some((b) => b.roomId === room.id && overlaps(b, startsAt, input.hours))) {
    throw new BookingConflictError('La sala è già prenotata in quell’orario');
  }
  let customer = db.customers.find((c) => c.email === input.email);
  if (!customer) {
    customer = { id: nextId(db.customers), email: input.email, fullName: input.fullName };
    db.customers.push(customer);
  }
  const booking: Booking = {
    id: nextId(db.bookings),
    roomId: room.id,
    customerId: customer.id,
    startsAt: startsAt.toISOString(),
    hours: input.hours,
    status: 'pending',
  };
  db.bookings.push(booking);
  return { booking, priceCents: quote(room, startsAt, input.hours) };
}

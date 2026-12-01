'use server';

import { BookingConflictError, createBooking } from '@/lib/repositories/bookings.ts';
import { formatEuro } from '@/lib/pricing.ts';
import { validateBooking } from '@/lib/validation.ts';

export type BookingState =
  | { status: 'idle' }
  | { status: 'ok'; message: string }
  | { status: 'error'; errors: Record<string, string>; message?: string };

export async function createBookingAction(_prev: BookingState, form: FormData): Promise<BookingState> {
  const parsed = validateBooking(Object.fromEntries(form));
  if (!parsed.ok) return { status: 'error', errors: parsed.errors };
  try {
    const { booking, priceCents } = createBooking(parsed.value);
    return { status: 'ok', message: `Prenotazione #${booking.id} registrata: ${formatEuro(priceCents)}` };
  } catch (e) {
    if (e instanceof BookingConflictError) return { status: 'error', errors: {}, message: e.message };
    throw e;
  }
}

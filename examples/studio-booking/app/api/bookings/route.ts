import { NextResponse } from 'next/server';
import { BookingConflictError, createBooking } from '@/lib/repositories/bookings.ts';
import { validateBooking } from '@/lib/validation.ts';

export async function POST(request: Request) {
  const parsed = validateBooking(await request.json());
  if (!parsed.ok) return NextResponse.json({ errors: parsed.errors }, { status: 400 });
  try {
    const { booking, priceCents } = createBooking(parsed.value);
    return NextResponse.json({ booking, priceCents }, { status: 201 });
  } catch (e) {
    if (e instanceof BookingConflictError) return NextResponse.json({ error: e.message }, { status: 409 });
    throw e;
  }
}

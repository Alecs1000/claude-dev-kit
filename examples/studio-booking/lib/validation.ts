import { MAX_HOURS } from './pricing.ts';

export type BookingInput = { roomId: number; email: string; fullName: string; startsAt: string; hours: number };
export type ValidationResult = { ok: true; value: BookingInput } | { ok: false; errors: Record<string, string> };

export function validateBooking(raw: Record<string, unknown>): ValidationResult {
  const errors: Record<string, string> = {};
  const roomId = Number(raw.roomId);
  const hours = Number(raw.hours);
  const email = String(raw.email ?? '').trim();
  const fullName = String(raw.fullName ?? '').trim();
  const startsAt = String(raw.startsAt ?? '');

  if (!Number.isInteger(roomId) || roomId < 1) errors.roomId = 'Seleziona una sala';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.email = 'Email non valida';
  if (fullName.length < 2) errors.fullName = 'Inserisci un nome';
  if (Number.isNaN(Date.parse(startsAt))) errors.startsAt = 'Data non valida';
  else if (Date.parse(startsAt) < Date.now()) errors.startsAt = 'La data deve essere futura';
  if (!Number.isInteger(hours) || hours < 1 || hours > MAX_HOURS) errors.hours = `Da 1 a ${MAX_HOURS} ore`;

  return Object.keys(errors).length
    ? { ok: false, errors }
    : { ok: true, value: { roomId, email, fullName, startsAt, hours } };
}

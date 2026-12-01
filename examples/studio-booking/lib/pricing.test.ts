import assert from 'node:assert/strict';
import { test } from 'node:test';
import { quote } from './pricing.ts';
import { validateBooking } from './validation.ts';

const room = { id: 1, studioId: 1, name: 'Sala A', hourlyRateCents: 1800, capacity: 5 };

test('daytime price is rate times hours', () => {
  assert.equal(quote(room, new Date('2030-01-10T10:00:00'), 3), 5400);
});

test('evening sessions cost 20% more', () => {
  assert.equal(quote(room, new Date('2030-01-10T20:00:00'), 2), 4320);
});

test('hours outside 1..8 are rejected', () => {
  assert.throws(() => quote(room, new Date(), 0), RangeError);
  assert.throws(() => quote(room, new Date(), 9), RangeError);
});

test('validation reports every invalid field', () => {
  const r = validateBooking({ roomId: '0', email: 'x', fullName: '', startsAt: 'nope', hours: '12' });
  assert.equal(r.ok, false);
  if (!r.ok) assert.deepEqual(Object.keys(r.errors).sort(), ['email', 'fullName', 'hours', 'roomId', 'startsAt']);
});

test('valid input passes', () => {
  const r = validateBooking({ roomId: '1', email: 'a@b.it', fullName: 'Band', startsAt: '2099-01-01T10:00', hours: '2' });
  assert.equal(r.ok, true);
});

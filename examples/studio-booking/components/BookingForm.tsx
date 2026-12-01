'use client';

import { useActionState } from 'react';
import { createBookingAction, type BookingState } from '@/app/bookings/new/actions.ts';
import type { Room } from '@/lib/types.ts';
import { Button } from './Button.tsx';

const initial: BookingState = { status: 'idle' };

export function BookingForm({ rooms }: { rooms: Room[] }) {
  const [state, action, pending] = useActionState(createBookingAction, initial);
  const err = (k: string) => (state.status === 'error' ? state.errors[k] : undefined);
  return (
    <form action={action} style={{ display: 'grid', gap: 'var(--space-md)', maxWidth: 420 }}>
      <label>
        Sala
        <select name="roomId" required>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        {err('roomId') && <small role="alert">{err('roomId')}</small>}
      </label>
      <label>
        Nome della band
        <input name="fullName" required minLength={2} />
        {err('fullName') && <small role="alert">{err('fullName')}</small>}
      </label>
      <label>
        Email
        <input name="email" type="email" required />
        {err('email') && <small role="alert">{err('email')}</small>}
      </label>
      <label>
        Inizio
        <input name="startsAt" type="datetime-local" required />
        {err('startsAt') && <small role="alert">{err('startsAt')}</small>}
      </label>
      <label>
        Ore
        <input name="hours" type="number" min={1} max={8} defaultValue={2} required />
        {err('hours') && <small role="alert">{err('hours')}</small>}
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? 'Invio…' : 'Prenota'}
      </Button>
      {state.status === 'ok' && <p role="status">{state.message}</p>}
      {state.status === 'error' && state.message && <p role="alert">{state.message}</p>}
    </form>
  );
}

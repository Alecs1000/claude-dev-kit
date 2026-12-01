import Link from 'next/link';
import { roomsOf } from '@/lib/repositories/studios.ts';
import type { Studio } from '@/lib/types.ts';
import { PriceTag } from './PriceTag.tsx';

export function StudioCard({ studio }: { studio: Studio }) {
  const rooms = roomsOf(studio.id);
  const from = Math.min(...rooms.map((r) => r.hourlyRateCents));
  return (
    <article style={{ border: '1px solid var(--color-muted)', borderRadius: 'var(--radius-md)', padding: 'var(--space-md)' }}>
      <h2 style={{ margin: 0 }}>
        <Link href={`/studios/${studio.id}`}>{studio.name}</Link>
      </h2>
      <p style={{ color: 'var(--color-muted)' }}>
        {studio.city} · {rooms.length} sale · da <PriceTag cents={from} />/ora
      </p>
    </article>
  );
}

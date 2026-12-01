import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PriceTag } from '@/components/PriceTag.tsx';
import { getStudio, roomsOf } from '@/lib/repositories/studios.ts';

export default async function StudioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const studio = getStudio(Number(id));
  if (!studio) notFound();
  return (
    <main>
      <h1>{studio.name}</h1>
      <ul>
        {roomsOf(studio.id).map((r) => (
          <li key={r.id}>
            {r.name} · fino a {r.capacity} persone · <PriceTag cents={r.hourlyRateCents} />/ora
          </li>
        ))}
      </ul>
      <Link href={`/bookings/new?studio=${studio.id}`}>Prenota una sala</Link>
    </main>
  );
}

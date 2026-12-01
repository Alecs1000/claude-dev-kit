import { BookingForm } from '@/components/BookingForm.tsx';
import { getStudio, roomsOf } from '@/lib/repositories/studios.ts';

export default async function NewBooking({ searchParams }: { searchParams: Promise<{ studio?: string }> }) {
  const { studio: studioId } = await searchParams;
  const studio = getStudio(Number(studioId ?? 1));
  const rooms = studio ? roomsOf(studio.id) : [];
  return (
    <main>
      <h1>Prenota {studio ? studio.name : ''}</h1>
      {rooms.length ? <BookingForm rooms={rooms} /> : <p>Studio non trovato.</p>}
    </main>
  );
}

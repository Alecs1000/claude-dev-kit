import { StudioCard } from '@/components/StudioCard.tsx';
import { listStudios } from '@/lib/repositories/studios.ts';

export default function Home() {
  return (
    <main>
      <h1>Sale prove</h1>
      <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
        {listStudios().map((s) => (
          <StudioCard key={s.id} studio={s} />
        ))}
      </div>
    </main>
  );
}

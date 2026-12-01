import { formatEuro } from '@/lib/pricing.ts';

// Intentionally uses hardcoded values: /design-sync should report them
// and suggest var(--color-danger) and var(--space-sm).
export function PriceTag({ cents, evening = false }: { cents: number; evening?: boolean }) {
  return (
    <span style={{ fontWeight: 600, color: evening ? '#e5484d' : 'inherit', marginLeft: '8px' }}>
      {formatEuro(cents)}
      {evening ? ' (sera)' : ''}
    </span>
  );
}

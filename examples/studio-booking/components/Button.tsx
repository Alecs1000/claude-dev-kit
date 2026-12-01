import type { ButtonHTMLAttributes } from 'react';

export function Button(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      style={{
        background: 'var(--color-accent)',
        color: 'var(--color-surface)',
        border: 0,
        borderRadius: 'var(--radius-md)',
        padding: 'var(--space-sm) var(--space-md)',
        cursor: 'pointer',
        ...props.style,
      }}
    />
  );
}

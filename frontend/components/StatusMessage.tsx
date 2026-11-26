import { ReactNode } from 'react';

interface StatusMessageProps {
  variant?: 'info' | 'error';
  children: ReactNode;
}

// Simple box for "Loading...", "Not found", error texts, etc.
export function StatusMessage({ variant = 'info', children }: StatusMessageProps) {
  const colors =
    variant === 'error'
      ? 'border-red-200 bg-red-50 text-red-700'
      : 'border-slate-200 bg-white text-slate-600';

  return <div className={`rounded-xl border p-6 text-center ${colors}`}>{children}</div>;
}

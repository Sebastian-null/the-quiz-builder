import Link from 'next/link';
import { ReactNode } from 'react';

// Header with navigation + centered page content. Used on every page.
export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/quizzes" className="text-lg font-bold text-indigo-600">
            Quiz Builder
          </Link>
          <div className="flex items-center gap-4 text-sm font-medium">
            <Link href="/quizzes" className="text-slate-600 hover:text-slate-900">
              All quizzes
            </Link>
            <Link
              href="/create"
              className="rounded-lg bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-700"
            >
              + Create
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
    </div>
  );
}

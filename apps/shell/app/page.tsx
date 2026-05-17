'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { RemoteErrorBoundary } from '../components/RemoteErrorBoundary';

const SearchWidget = dynamic(
  () => import('searchMfe/SearchWidget').then((m) => ({ default: m.default ?? m })),
  { ssr: false },
);

export default function HomePage() {
  return (
    <main>
      <h1>Find your flight</h1>
      <RemoteErrorBoundary>
        <Suspense fallback={<div>Loading search form...</div>}>
          <SearchWidget />
        </Suspense>
      </RemoteErrorBoundary>
    </main>
  );
}

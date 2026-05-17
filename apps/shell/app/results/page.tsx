'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { RemoteErrorBoundary } from '../../components/RemoteErrorBoundary';

const ResultsPage = dynamic(
  () => import('resultsMfe/ResultsPage').then((m) => ({ default: m.default ?? m })),
  { ssr: false },
);

export default function ResultsRoute() {
  return (
    <main>
      <RemoteErrorBoundary>
        <Suspense fallback={<div>Loading results...</div>}>
          <ResultsPage />
        </Suspense>
      </RemoteErrorBoundary>
    </main>
  );
}

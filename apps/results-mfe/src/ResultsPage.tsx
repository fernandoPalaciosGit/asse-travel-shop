import { BffProvider, TranslationProvider } from '@asse/shared-kernel';
import { parseSearchCriteria } from './domain/parseSearchCriteria';

function ResultsContent() {
  const criteria = parseSearchCriteria(new URLSearchParams(window.location.search));

  if (criteria === null) return null;

  return (
    <div>
      <h1>Flights Results</h1>
      <pre>{JSON.stringify(criteria, null, 2)}</pre>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <BffProvider>
      <TranslationProvider locale="en-US">
        <ResultsContent />
      </TranslationProvider>
    </BffProvider>
  );
}

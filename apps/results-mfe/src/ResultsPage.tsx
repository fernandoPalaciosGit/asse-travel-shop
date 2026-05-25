import { BffProvider, TranslationProvider } from '@asse/shared-kernel';
import { SearchCriteria } from './domain/SearchCriteria';

function ResultsContent() {
  const criteria = SearchCriteria.fromUrlParams(new URLSearchParams(window.location.search));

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

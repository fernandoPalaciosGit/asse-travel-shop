import { BffProvider, TranslationProvider } from '@asse/shared-kernel';
import { parseSearchCriteria } from './domain/parseSearchCriteria';
import { useResults } from './features/results-list/hooks/useResults';
import { ResultsList } from './features/results-list/ResultsList';
import { FilterPanel } from './features/filters/FilterPanel';
import { SortBar } from './features/sorting/SortBar';
import { useFilters } from './features/filters/hooks/useFilters';
import { useSort } from './features/sorting/hooks/useSort';

function ResultsContent() {
  const criteria = parseSearchCriteria(new URLSearchParams(window.location.search));

  const { flightResults, isLoading, isError } = useResults(criteria);
  const { criteria: filterCriteria, applyFilter, resetFilters } = useFilters();
  const { order, changeSort } = useSort();

  const filteredOffers = flightResults ? flightResults.filter(filterCriteria) : [];
  const sortedOffers = flightResults
    ? [...filteredOffers].sort((a, b) => {
        if (order === 'price-asc') return a.price.amount - b.price.amount;
        if (order === 'duration-asc') {
          const dA = a.itineraries.reduce((s, it) => s + it.durationMinutes, 0);
          const dB = b.itineraries.reduce((s, it) => s + it.durationMinutes, 0);
          return dA - dB;
        }
        const depA = a.itineraries[0]?.segments[0]?.schedule.departAt ?? '';
        const depB = b.itineraries[0]?.segments[0]?.schedule.departAt ?? '';
        return depA.localeCompare(depB);
      })
    : [];

  if (criteria === null) return null;

  return (
    <div>
      <h1>
        Flights from {criteria.origin} to {criteria.destination}
      </h1>
      <p>
        {criteria.departDate}
        {criteria.returnDate ? ` — ${criteria.returnDate}` : ''}
        {' · '}
        {criteria.adults} adult{criteria.adults > 1 ? 's' : ''}
        {criteria.children > 0
          ? `, ${criteria.children} child${criteria.children > 1 ? 'ren' : ''}`
          : ''}
        {criteria.infants > 0
          ? `, ${criteria.infants} infant${criteria.infants > 1 ? 's' : ''}`
          : ''}
      </p>
      <SortBar order={order} onChange={changeSort} />
      <div style={{ display: 'flex', gap: '24px' }}>
        <FilterPanel criteria={filterCriteria} onFilter={applyFilter} onReset={resetFilters} />
        <main style={{ flex: 1 }}>
          <ResultsList offers={sortedOffers} isLoading={isLoading} isError={isError} />
        </main>
      </div>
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

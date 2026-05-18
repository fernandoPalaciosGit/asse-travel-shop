import { SearchFormProvider, useSearchFormContext } from './providers/SearchFormProvider';
import { SearchFormRoot } from './components/SearchFormRoot';
import { TripTypeField } from './components/TripTypeField';
import { LocationField } from './components/LocationField';
import { DateField } from './components/DateField';
import { PassengerGroup } from './components/PassengerGroup';
import { SearchButton } from './components/SearchButton';

export function SearchForm() {
  return (
    <SearchFormProvider>
      <SearchFormContent />
    </SearchFormProvider>
  );
}

function SearchFormContent() {
  const { formState } = useSearchFormContext();

  return (
    <SearchFormRoot>
      <TripTypeField />
      <LocationField field="origin" label="Origin" placeholder="From..." />
      <LocationField field="destination" label="Destination" placeholder="To..." />
      <DateField field="departDate" label="Departure date" />
      {formState.tripType === 'round-trip' && <DateField field="returnDate" label="Return date" />}
      <PassengerGroup />
      <SearchButton />
    </SearchFormRoot>
  );
}

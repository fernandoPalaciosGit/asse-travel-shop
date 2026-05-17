import type { Airport } from '@asse/shared-kernel';
import { AutocompleteInput } from '../autocomplete/AutocompleteInput';
import { useSearchForm } from './hooks/useSearchForm';
import type { TripType } from '../../domain/TripType';

export function SearchForm() {
  const { formState, setField, isValid, handleSubmit } = useSearchForm();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      noValidate
    >
      <div>
        <label>
          <input
            type="radio"
            name="tripType"
            value="one-way"
            checked={formState.tripType === 'one-way'}
            onChange={() => setField('tripType', 'one-way' as TripType)}
          />
          One way
        </label>
        <label>
          <input
            type="radio"
            name="tripType"
            value="round-trip"
            checked={formState.tripType === 'round-trip'}
            onChange={() => setField('tripType', 'round-trip' as TripType)}
          />
          Round trip
        </label>
      </div>

      <AutocompleteInput
        label="Origin"
        value={formState.origin}
        onChange={(airport: Airport | null) => setField('origin', airport)}
        placeholder="From..."
      />

      <AutocompleteInput
        label="Destination"
        value={formState.destination}
        onChange={(airport: Airport | null) => setField('destination', airport)}
        placeholder="To..."
      />

      <div>
        <label htmlFor="departDate">Departure date</label>
        <input
          id="departDate"
          type="date"
          value={formState.departDate}
          onChange={(e) => setField('departDate', e.target.value)}
          min={new Date().toISOString().slice(0, 10)}
          required
        />
      </div>

      {formState.tripType === 'round-trip' && (
        <div>
          <label htmlFor="returnDate">Return date</label>
          <input
            id="returnDate"
            type="date"
            value={formState.returnDate}
            onChange={(e) => setField('returnDate', e.target.value)}
            min={formState.departDate || new Date().toISOString().slice(0, 10)}
            required
          />
        </div>
      )}

      <fieldset>
        <legend>Passengers</legend>
        <label>
          Adults
          <input
            type="number"
            min={1}
            value={formState.adults}
            onChange={(e) => setField('adults', Math.max(1, parseInt(e.target.value, 10) || 1))}
          />
        </label>
        <label>
          Children
          <input
            type="number"
            min={0}
            value={formState.children}
            onChange={(e) => setField('children', Math.max(0, parseInt(e.target.value, 10) || 0))}
          />
        </label>
        <label>
          Infants
          <input
            type="number"
            min={0}
            value={formState.infants}
            onChange={(e) => setField('infants', Math.max(0, parseInt(e.target.value, 10) || 0))}
          />
        </label>
      </fieldset>

      <button type="submit" disabled={!isValid()}>
        Search flights
      </button>
    </form>
  );
}

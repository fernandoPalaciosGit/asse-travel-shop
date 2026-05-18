import { useSearchFormContext } from '../providers/SearchFormProvider';

export function TripTypeField() {
  const { formState, setField } = useSearchFormContext();
  const value = formState.tripType;

  return (
    <div>
      <label>
        <input
          type="radio"
          name="tripType"
          value="one-way"
          checked={value === 'one-way'}
          onChange={() => setField('tripType', 'one-way')}
        />
        One way
      </label>
      <label>
        <input
          type="radio"
          name="tripType"
          value="round-trip"
          checked={value === 'round-trip'}
          onChange={() => setField('tripType', 'round-trip')}
        />
        Round trip
      </label>
    </div>
  );
}

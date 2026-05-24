import { useSearchFormContext } from '../providers/SearchFormProvider';

export function TripTypeField() {
  const { formState, setField } = useSearchFormContext();
  const value = formState.tripType;

  return (
    <div className="flex w-fit gap-1 rounded-full border border-border p-1">
      {(['one-way', 'round-trip'] as const).map((type) => (
        <label
          key={type}
          className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            value === type
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <input
            type="radio"
            name="tripType"
            value={type}
            checked={value === type}
            onChange={() => setField('tripType', type)}
            className="sr-only"
          />
          {type === 'one-way' ? 'One way' : 'Round trip'}
        </label>
      ))}
    </div>
  );
}

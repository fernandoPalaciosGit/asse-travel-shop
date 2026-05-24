import { useSearchFormContext } from '../providers/SearchFormProvider';
import { PassengerField } from './PassengerField';

export function PassengerGroup() {
  const { formState, setField } = useSearchFormContext();
  const passengers = formState.passengers;

  return (
    <fieldset className="flex flex-col gap-3 rounded-md border border-border p-4">
      <legend className="px-1 text-sm font-semibold text-foreground">Passengers</legend>
      <PassengerField
        id="adults"
        label="Adults"
        value={passengers.adults}
        onChange={(adults) => setField('passengers', { ...passengers, adults })}
        min={1}
      />
      <PassengerField
        id="children"
        label="Children"
        value={passengers.children}
        onChange={(children) => setField('passengers', { ...passengers, children })}
        min={0}
      />
      <PassengerField
        id="infants"
        label="Infants"
        value={passengers.infants}
        onChange={(infants) => setField('passengers', { ...passengers, infants })}
        min={0}
      />
    </fieldset>
  );
}

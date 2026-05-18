import { useSearchFormContext } from '../providers/SearchFormProvider';
import { PassengerField } from './PassengerField';

export function PassengerGroup() {
  const { formState, setField } = useSearchFormContext();
  const passengers = formState.passengers;

  return (
    <fieldset>
      <legend>Passengers</legend>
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

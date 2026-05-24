import { Input, Label } from '@asse/ui-components';
import { useSearchFormContext } from '../providers/SearchFormProvider';

interface DateFieldProps {
  field: 'departDate' | 'returnDate';
  label: string;
}

export function DateField({ field, label }: DateFieldProps) {
  const { formState, setField } = useSearchFormContext();
  const today = new Date().toISOString().slice(0, 10);
  const value = formState[field] ?? '';
  const min = field === 'returnDate' ? formState.departDate || today : today;

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={field}>{label}</Label>
      <Input
        id={field}
        type="date"
        value={value}
        onChange={(e) => setField(field, e.target.value)}
        min={min}
        required
      />
    </div>
  );
}

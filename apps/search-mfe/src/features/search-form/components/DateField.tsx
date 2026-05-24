import { useTranslation } from '@asse/shared-kernel';
import { Input, Label } from '@asse/ui-design';
import { useSearchFormContext } from '../providers/SearchFormProvider';

interface DateFieldProps {
  field: 'departDate' | 'returnDate';
  label: string;
}

export function DateField({ field, label }: DateFieldProps) {
  const t = useTranslation();
  const { formState, setField, fieldFailures } = useSearchFormContext();
  const today = new Date().toISOString().slice(0, 10);
  const value = formState[field] ?? '';
  const min = field === 'returnDate' ? formState.departDate || today : today;
  const errors = fieldFailures[field];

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
        error={!!errors?.length}
      />
      {errors?.map((error, index) => (
        <p key={index} className="text-xs text-critical-50">
          {t(`error.${error}`)}
        </p>
      ))}
    </div>
  );
}

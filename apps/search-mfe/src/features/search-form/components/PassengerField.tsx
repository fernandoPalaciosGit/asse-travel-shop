interface PassengerFieldProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export function PassengerField({ id, label, value, onChange, min = 0, max }: PassengerFieldProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseInt(e.target.value, 10);
    const clamped = Number.isNaN(parsed)
      ? min
      : Math.max(min, max !== undefined ? Math.min(max, parsed) : parsed);
    onChange(clamped);
  };

  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="number" value={value} onChange={handleChange} min={min} max={max} />
    </div>
  );
}

import type { ReactNode } from 'react';
import { useSearchFormContext } from '../providers/SearchFormProvider';

interface SearchFormRootProps {
  children: ReactNode;
}

export function SearchFormRoot({ children }: SearchFormRootProps) {
  const { handleSubmit } = useSearchFormContext();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      noValidate
      className="flex flex-col gap-4 rounded-2xl bg-background p-4 shadow-lg md:p-6"
    >
      {children}
    </form>
  );
}

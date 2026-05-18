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
    >
      {children}
    </form>
  );
}

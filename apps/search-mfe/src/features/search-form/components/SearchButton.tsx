import type { ReactNode } from 'react';
import { useSearchFormContext } from '../providers/SearchFormProvider';

interface SearchButtonProps {
  children?: ReactNode;
}

export function SearchButton({ children = 'Search flights' }: SearchButtonProps) {
  const { isValid } = useSearchFormContext();

  return (
    <button type="submit" disabled={!isValid()}>
      {children}
    </button>
  );
}

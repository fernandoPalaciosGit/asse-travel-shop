import type { ReactNode } from 'react';
import { Button } from '@asse/ui-components';
import { useSearchFormContext } from '../providers/SearchFormProvider';

interface SearchButtonProps {
  children?: ReactNode;
}

export function SearchButton({ children = 'Search flights' }: SearchButtonProps) {
  const { isValid } = useSearchFormContext();

  return (
    <Button type="submit" variant="primary" className="w-full py-3 text-base" disabled={!isValid()}>
      {children}
    </Button>
  );
}

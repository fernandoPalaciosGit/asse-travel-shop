import type { FC } from 'react';
import { Button } from '@asse/ui-design';
import { useSearchFormContext } from '../providers/SearchFormProvider';
import { useTranslation } from '@asse/shared-kernel';

const SearchButton: FC = () => {
  const { isValid } = useSearchFormContext();
  const t = useTranslation();
  const valid = isValid();

  return (
    <Button
      type="submit"
      variant={valid ? 'primary' : 'secondary'}
      className="w-full md:w-auto py-3 text-base"
      disabled={!valid}
    >
      {t('search.button')}
    </Button>
  );
};

export default SearchButton;

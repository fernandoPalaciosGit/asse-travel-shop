import { BffProvider } from '@asse/shared-kernel';
import { SearchForm } from './features/search-form/SearchForm';
import { SearchFormProvider } from './features/search-form/providers/SearchFormProvider';

export default function SearchWidget() {
  return (
    <BffProvider>
      <SearchFormProvider>
        <SearchForm />
      </SearchFormProvider>
    </BffProvider>
  );
}

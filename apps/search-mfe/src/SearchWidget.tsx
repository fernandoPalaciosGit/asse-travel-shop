import { BffProvider, TranslationProvider } from '@asse/shared-kernel';
import { SearchFormProvider } from './features/search-form/providers/SearchFormProvider';
import { SearchForm } from './features/search-form/SearchForm';

export default function SearchWidget() {
  return (
    <BffProvider>
      <TranslationProvider locale="en-US">
        <SearchFormProvider>
          <SearchForm />
        </SearchFormProvider>
      </TranslationProvider>
    </BffProvider>
  );
}

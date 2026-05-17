import { BffProvider } from '@asse/shared-kernel';
import { SearchForm } from './features/search-form/SearchForm';

export default function SearchWidget() {
  return (
    <BffProvider>
      <SearchForm />
    </BffProvider>
  );
}

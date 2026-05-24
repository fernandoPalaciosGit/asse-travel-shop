import { createContext, useContext, type ReactNode } from 'react';
import useSearchForm from './useSearchForm';
import type { ISearchQuery } from '../../../domain/SearchQuery';
import type { ValidationError } from '../../../domain/SearchQueryValidator';
import { SearchRequest } from '../../../domain/SearchRequest';

interface SearchFormContextValue {
  formState: ISearchQuery;
  setField: <K extends keyof ISearchQuery>(field: K, value: ISearchQuery[K]) => void;
  isValid: () => boolean;
  handleSubmit: () => void;
  fieldFailures: ValidationError['failures'];
}

const SearchFormContext = createContext<SearchFormContextValue | null>(null);

export function SearchFormProvider({ children }: { children: ReactNode }) {
  const params = new URLSearchParams(window.location.search);
  const initialFormState = SearchRequest.fromUrlParams(params);
  const context = useSearchForm(initialFormState);

  return <SearchFormContext.Provider value={context}>{children}</SearchFormContext.Provider>;
}

export function useSearchFormContext(): SearchFormContextValue {
  const context = useContext(SearchFormContext);
  if (!context) throw new Error('useSearchFormContext must be used within SearchFormProvider');
  return context;
}

import { useState, useCallback, useMemo } from 'react';
import type { ISearchQuery } from '../../../domain/SearchQuery';
import { SearchQuery } from '../../../domain/SearchQuery';
import { SearchQueryValidator } from '../../../domain/SearchQueryValidator';
import { SearchRequest } from '../../../domain/SearchRequest';

const useSearchForm = (initialState: ISearchQuery) => {
  const [formState, setFormState] = useState(initialState);
  const setField = useCallback(<K extends keyof ISearchQuery>(field: K, value: ISearchQuery[K]) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  }, []);

  const searchFormResults = useMemo(() => SearchQueryValidator.validate(formState), [formState]);

  const isValid = useCallback(() => searchFormResults.ok, [searchFormResults]);

  const fieldFailures = useMemo(() => {
    if (searchFormResults.ok) return {};
    return searchFormResults.failures;
  }, [searchFormResults]);

  const handleSubmit = useCallback(() => {
    if (!searchFormResults.ok) return; // proteger la validación a través del modelo también está protegida por la UI.

    const query = SearchQuery.create(searchFormResults.value);
    const params = SearchRequest.fromSearchQuery(query);
    window.location.assign(`/results?${params.toString()}`);
  }, [searchFormResults]);

  return { formState, setField, isValid, handleSubmit, fieldFailures };
};

export default useSearchForm;

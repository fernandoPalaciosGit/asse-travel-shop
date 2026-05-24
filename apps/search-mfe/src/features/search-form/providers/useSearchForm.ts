import { useState, useCallback, useMemo } from 'react';
import type { ISearchQuery } from '../../../domain/SearchQuery';
import { SearchQuery } from '../../../domain/SearchQuery';
import { SearchQueryValidator } from '../../../domain/SearchQueryValidator';
import type { FieldName, ValidationFailure } from '../../../domain/SearchQueryValidator';
import { SearchRequest } from '../../../domain/SearchRequest';

const useSearchForm = (initialState: ISearchQuery) => {
  const [formState, setFormState] = useState(initialState);
  const setField = useCallback(<K extends keyof ISearchQuery>(field: K, value: ISearchQuery[K]) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  }, []);

  const validationResult = useMemo(() => SearchQueryValidator.validate(formState), [formState]);

  const isValid = useCallback(() => validationResult.ok, [validationResult]);

  const fieldFailures = useMemo((): Partial<Record<FieldName, ValidationFailure>> => {
    if (validationResult.ok) return {};
    return validationResult.fieldFailures;
  }, [validationResult]);

  const handleSubmit = useCallback(() => {
    if (!validationResult.ok) return; // proteger la validación a través del modelo también está protegida por la UI.

    const query = SearchQuery.create(validationResult.value);
    const params = SearchRequest.fromSearchQuery(query);
    window.location.assign(`/results?${params.toString()}`);
  }, [validationResult]);

  return { formState, setField, isValid, handleSubmit, fieldFailures };
};

export default useSearchForm;

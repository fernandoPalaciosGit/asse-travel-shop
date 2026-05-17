import { useState, useCallback } from 'react';
import type { SortOrder } from '../../../domain/FlightResults';

export function useSort(initial: SortOrder = 'price-asc') {
  const [order, setOrder] = useState<SortOrder>(initial);

  const changeSort = useCallback((next: SortOrder) => {
    setOrder(next);
  }, []);

  return { order, changeSort };
}

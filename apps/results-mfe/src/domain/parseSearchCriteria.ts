import { searchUrlSchema } from '@asse/shared-kernel';

export function parseSearchCriteria(params: URLSearchParams) {
  const raw = Object.fromEntries(params.entries());
  const result = searchUrlSchema.safeParse(raw);
  if (!result.success) return null;
  return result.data;
}

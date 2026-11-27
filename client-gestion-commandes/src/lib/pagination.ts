export interface Paged<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

type Envelope<T> = {
  items?: T[];
  data?: T[];
  results?: T[];
  totalCount?: number;
  total?: number;
  totalItems?: number;
};

// Accepte un tableau simple OU une enveloppe paginée : seul endroit à adapter.
export function normalizePaged<T>(
  payload: T[] | Envelope<T>,
  page: number,
  pageSize: number,
): Paged<T> {
  if (Array.isArray(payload))
    return { items: payload, totalCount: payload.length, page, pageSize };
  const items = payload.items ?? payload.data ?? payload.results ?? [];
  const totalCount =
    payload.totalCount ?? payload.total ?? payload.totalItems ?? items.length;
  return { items, totalCount, page, pageSize };
}

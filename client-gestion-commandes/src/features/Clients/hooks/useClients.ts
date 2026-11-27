import { useCallback, useEffect, useMemo, useState } from "react";
import * as clientService from "../services/clientService";
import type {
  Client,
  ClientFilters,
  ClientQuery,
  PagedResult,
  SortableField,
} from "../types/client";
import { useDebouncedValue } from "./useDebouncedValue";

const EMPTY_FILTERS: ClientFilters = { civilite: "", nom: "", prenom: "", email: "" };
const DEFAULT_PAGE_SIZE = 10;
const FILTER_DEBOUNCE_MS = 350;

interface ListRequest {
  query: ClientQuery;
  token: number;
}

interface SettledRequest {
  request: ListRequest;
  error: string | null;
}

interface SortState {
  sortBy: SortableField | null;
  desc: boolean;
}

/** La page n'est valable que pour les filtres appliqués auxquels elle se rapporte. */
interface PageState {
  page: number;
  forFilters: ClientFilters;
}

const toMessage = (err: unknown): string =>
  err instanceof Error ? err.message : "Une erreur inattendue est survenue.";

export function useClients() {
  const [filters, setFilters] = useState<ClientFilters>(EMPTY_FILTERS);
  const appliedFilters = useDebouncedValue(filters, FILTER_DEBOUNCE_MS);

  const [sort, setSort] = useState<SortState>({ sortBy: null, desc: false });
  const [pageSize, setPageSizeState] = useState<number>(DEFAULT_PAGE_SIZE);
  const [pageState, setPageState] = useState<PageState>({
    page: 1,
    forFilters: EMPTY_FILTERS,
  });
  const [token, setToken] = useState<number>(0);

  const [data, setData] = useState<PagedResult<Client>>({ items: [], totalCount: 0 });
  const [settled, setSettled] = useState<SettledRequest | null>(null);

  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Quand les filtres appliqués changent, on revient automatiquement à la page 1.
  const page = pageState.forFilters === appliedFilters ? pageState.page : 1;

  const request = useMemo<ListRequest>(
    () => ({
      query: { page, pageSize, filters: appliedFilters, sortBy: sort.sortBy, desc: sort.desc },
      token,
    }),
    [page, pageSize, appliedFilters, sort, token],
  );

  useEffect(() => {
    const controller = new AbortController();

    clientService
      .getClients(request.query, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setData(result);
        setSettled({ request, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setSettled({ request, error: toMessage(err) });
      });

    return () => controller.abort();
  }, [request]);

  // État dérivé : on charge tant que la dernière requête n'a pas répondu.
  const isLoading = settled?.request !== request;
  const error = settled?.request === request ? settled.error : null;
  const totalPages = Math.max(1, Math.ceil(data.totalCount / pageSize));

  const hasActiveFilters =
    filters.civilite !== "" ||
    filters.nom.trim() !== "" ||
    filters.prenom.trim() !== "" ||
    filters.email.trim() !== "";

  /* ------------------------------ Navigation ------------------------------ */

  const setFilter = useCallback(
    <K extends keyof ClientFilters>(key: K, value: ClientFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const resetFilters = useCallback(() => setFilters(EMPTY_FILTERS), []);

  const setPage = useCallback(
    (next: number) => setPageState({ page: Math.max(1, next), forFilters: appliedFilters }),
    [appliedFilters],
  );

  const setPageSize = useCallback(
    (size: number) => {
      setPageSizeState(size);
      setPageState({ page: 1, forFilters: appliedFilters });
    },
    [appliedFilters],
  );

  /** Cycle : croissant → décroissant → sans tri. */
  const toggleSort = useCallback(
    (field: SortableField) => {
      setSort((prev) => {
        if (prev.sortBy !== field) return { sortBy: field, desc: false };
        if (!prev.desc) return { sortBy: field, desc: true };
        return { sortBy: null, desc: false };
      });
      setPageState({ page: 1, forFilters: appliedFilters });
    },
    [appliedFilters],
  );

  const reload = useCallback(() => setToken((t) => t + 1), []);

  /* ------------------------------ Suppression ------------------------------ */

  const removeClient = useCallback(
    async (id: number | string): Promise<boolean> => {
      setIsMutating(true);
      setActionError(null);
      try {
        await clientService.deleteClient(id);
        // Dernier élément d'une page > 1 supprimé : on recule d'une page.
        if (data.items.length === 1 && page > 1) {
          setPageState({ page: page - 1, forFilters: appliedFilters });
        } else {
          reload();
        }
        return true;
      } catch (err) {
        setActionError(toMessage(err));
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [data.items.length, page, appliedFilters, reload],
  );

  const clearActionError = useCallback(() => setActionError(null), []);

  return {
    clients: data.items,
    totalCount: data.totalCount,
    totalPages,
    page,
    pageSize,
    filters,
    sortBy: sort.sortBy,
    desc: sort.desc,
    hasActiveFilters,
    isLoading,
    isMutating,
    error,
    actionError,
    setFilter,
    resetFilters,
    toggleSort,
    setPage,
    setPageSize,
    reload,
    removeClient,
    clearActionError,
  };
}
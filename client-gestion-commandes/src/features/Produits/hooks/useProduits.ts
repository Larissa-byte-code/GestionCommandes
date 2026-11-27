import { useCallback, useMemo, useState } from "react";
import { useAsync } from "../../../lib/useAsync";
import { useDebounce } from "../../../lib/useDebounce";
import { produitService } from "../services/produitService";
import type { ProduitFilters } from "../types/ProduitDTO";

export type PriceSort = "none" | "asc" | "desc";

export function useProduits() {
  const [reference, setReference] = useState("");
  const [libelle, setLibelle] = useState("");
  const [priceSort, setPriceSort] = useState<PriceSort>("none");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(20);

  const debouncedReference = useDebounce(reference.trim());
  const debouncedLibelle = useDebounce(libelle.trim());

  const filters = useMemo<ProduitFilters>(
    () => ({
      reference: debouncedReference || undefined,
      libelle: debouncedLibelle || undefined,
      page,
      pageSize,
      sortBy: priceSort === "none" ? undefined : "prix",
      desc: priceSort === "desc",
    }),
    [debouncedReference, debouncedLibelle, page, pageSize, priceSort],
  );

  const { data, loading, error, reload } = useAsync(
    () => produitService.list(filters),
    [
      filters.reference,
      filters.libelle,
      filters.page,
      filters.pageSize,
      filters.sortBy,
      filters.desc,
    ],
  );

  const updateReference = useCallback((v: string) => {
    setReference(v);
    setPage(1);
  }, []);
  const updateLibelle = useCallback((v: string) => {
    setLibelle(v);
    setPage(1);
  }, []);
  const setPageSize = useCallback((n: number) => {
    setPageSizeState(n);
    setPage(1);
  }, []);
  const togglePriceSort = useCallback(() => {
    setPriceSort((s) => (s === "none" ? "asc" : s === "asc" ? "desc" : "none"));
    setPage(1);
  }, []);
  const resetFilters = useCallback(() => {
    setReference("");
    setLibelle("");
    setPriceSort("none");
    setPage(1);
  }, []);

  const hasFilters = reference !== "" || libelle !== "";

  return {
    produits: data?.items ?? [],
    totalCount: data?.totalCount ?? 0,
    loading,
    error,
    reload,
    reference,
    libelle,
    priceSort,
    page,
    pageSize,
    hasFilters,
    setReference: updateReference,
    setLibelle: updateLibelle,
    setPage,
    setPageSize,
    togglePriceSort,
    resetFilters,
  };
}

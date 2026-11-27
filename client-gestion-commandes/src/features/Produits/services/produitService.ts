import { apiClient } from "../../../lib/apiClient";
import { toApiError } from "../../../lib/errors";
import { normalizePaged, type Paged } from "../../../lib/pagination";
import type { Produit } from "../types/Produit";
import type {
  CreateProduitDTO,
  ProduitFilters,
  UpdateProduitDTO,
} from "../types/ProduitDTO";

const BASE = "/api/produits";
const NOT_FOUND = "Ce produit est introuvable. Il a peut-être été supprimé.";
const CONFLICT = "Cette référence existe déjà. Choisissez une autre référence.";

export const produitService = {
  async list(filters: ProduitFilters): Promise<Paged<Produit>> {
    const params: Record<string, string | number | boolean> = {
      page: filters.page,
      pageSize: filters.pageSize,
    };
    if (filters.reference) params.reference = filters.reference;
    if (filters.libelle) params.libelle = filters.libelle;
    if (filters.sortBy) {
      params.sortBy = filters.sortBy;
      params.desc = filters.desc ?? false;
    }
    try {
      const { data } = await apiClient.get<
        Produit[] | { items: Produit[]; totalCount: number }
      >(BASE, { params });
      return normalizePaged(data, filters.page, filters.pageSize);
    } catch (e) {
      throw toApiError(e);
    }
  },

  async getById(id: number): Promise<Produit> {
    try {
      const { data } = await apiClient.get<Produit>(`${BASE}/${id}`);
      return data;
    } catch (e) {
      throw toApiError(e, { notFound: NOT_FOUND });
    }
  },

  async create(dto: CreateProduitDTO): Promise<void> {
    // 201
    try {
      await apiClient.post(BASE, dto);
    } catch (e) {
      throw toApiError(e, { conflict: CONFLICT });
    }
  },

  async update(id: number, dto: UpdateProduitDTO): Promise<void> {
    // 204
    try {
      await apiClient.put(`${BASE}/${id}`, dto);
    } catch (e) {
      throw toApiError(e, { notFound: NOT_FOUND, conflict: CONFLICT });
    }
  },

  async remove(id: number): Promise<void> {
    // 204
    try {
      await apiClient.delete(`${BASE}/${id}`);
    } catch (e) {
      throw toApiError(e, { notFound: NOT_FOUND });
    }
  },
};

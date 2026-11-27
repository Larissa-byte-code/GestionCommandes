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

interface ProduitApi extends Omit<Produit, "id"> {
  id?: number;
  idProduit?: number;
  IDProduit?: number;
}

function mapProduit(produit: ProduitApi): Produit {
  return {
    ...produit,
    id: produit.id ?? produit.idProduit ?? produit.IDProduit ?? 0,
  };
}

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
        ProduitApi[] | { items: ProduitApi[]; totalCount: number }
      >(BASE, { params });
      const paged = normalizePaged(data, filters.page, filters.pageSize);
      return { ...paged, items: paged.items.map(mapProduit) };
    } catch (e) {
      throw toApiError(e);
    }
  },

  async getById(id: number): Promise<Produit> {
    try {
      const { data } = await apiClient.get<ProduitApi>(`${BASE}/${id}`);
      return mapProduit(data);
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

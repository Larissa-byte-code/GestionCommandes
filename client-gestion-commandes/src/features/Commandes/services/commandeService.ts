import { apiClient } from "../../../lib/apiClient";
import { toApiError } from "../../../lib/errors";
import { normalizePaged, type Paged } from "../../../lib/pagination";
import type { Client } from "../../Clients/types/client";
import type {
  Commande,
  CommandeSummary,
  LigneCommande,
} from "../types/Commande";
import type { CreateCommandeDTO } from "../types/CreateCommandeDTO";

const BASE = "/api/commandes";
const NOT_FOUND = "Cette commande est introuvable.";

// Formes brutes de l'API (hypothèses) : à ajuster si tes noms de champs diffèrent.
interface LigneApi {
  produitId?: number;
  produit?: { id: number; reference?: string; libelle?: string } | null;
  referenceProduit?: string | null;
  libelleProduit?: string | null;
  quantite: number;
  prixUnitaire: number;
  sousTotal?: number;
}

interface CommandeApi {
  id: number;
  numero?: string | null;
  clientId?: number;
  client?: Client | null;
  dateCommande?: string;
  date?: string;
  statut?: string | null;
  total?: number;
  montantTotal?: number;
  lignes?: LigneApi[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const toId = (value: number | string | undefined): number => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

function mapLigne(l: LigneApi): LigneCommande {
  return {
    produitId: l.produitId ?? l.produit?.id ?? 0,
    referenceProduit: l.referenceProduit ?? l.produit?.reference ?? null,
    libelleProduit:
      l.libelleProduit ??
      l.produit?.libelle ??
      `Produit #${l.produitId ?? "?"}`,
    quantite: l.quantite,
    prixUnitaire: l.prixUnitaire,
    sousTotal: l.sousTotal ?? round2(l.quantite * l.prixUnitaire),
  };
}

function mapSummary(c: CommandeApi): CommandeSummary {
  const lignes = (c.lignes ?? []).map(mapLigne);
  return {
    id: c.id,
    numero: c.numero ?? `CMD-${String(c.id).padStart(5, "0")}`,
    clientId: toId(c.clientId) || toId(c.client?.id),
    client: c.client ?? null,
    dateCommande: c.dateCommande ?? c.date ?? "",
    statut: c.statut ?? null,
    total:
      c.total ??
      c.montantTotal ??
      round2(lignes.reduce((sum, l) => sum + l.sousTotal, 0)),
  };
}

const mapCommande = (c: CommandeApi): Commande => ({
  ...mapSummary(c),
  lignes: (c.lignes ?? []).map(mapLigne),
});

export const commandeService = {
  async list(
    page: number,
    pageSize: number,
    clientId?: number,
  ): Promise<Paged<CommandeSummary>> {
    try {
      const { data } = await apiClient.get<
        CommandeApi[] | { items: CommandeApi[]; totalCount: number }
      >(BASE, { params: { page, pageSize, clientId } });
      const paged = normalizePaged(data, page, pageSize);
      return { ...paged, items: paged.items.map(mapSummary) };
    } catch (e) {
      throw toApiError(e);
    }
  },

  async getById(id: number): Promise<Commande> {
    try {
      const { data } = await apiClient.get<CommandeApi>(`${BASE}/${id}`);
      return mapCommande(data);
    } catch (e) {
      throw toApiError(e, { notFound: NOT_FOUND });
    }
  },

  async create(dto: CreateCommandeDTO): Promise<void> {
    try {
      await apiClient.post(BASE, dto);
    } catch (e) {
      throw toApiError(e, {
        notFound: "Le client ou un produit sélectionné n’existe plus.",
      });
    }
  },

  async update(id: number, dto: CreateCommandeDTO): Promise<void> {
    try {
      await apiClient.put(`${BASE}/${id}`, dto);
    } catch (e) {
      throw toApiError(e, {
        notFound: NOT_FOUND,
        conflict: "Cette commande ne peut plus être modifiée.",
      });
    }
  },

  async remove(id: number): Promise<void> {
    try {
      await apiClient.delete(`${BASE}/${id}`);
    } catch (e) {
      throw toApiError(e, {
        notFound: NOT_FOUND,
        conflict: "Cette commande ne peut plus être supprimée.",
      });
    }
  },
};

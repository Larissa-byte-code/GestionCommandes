import { apiClient } from "../../../lib/apiClient";
import { toApiError } from "../../../lib/errors";
import { normalizePaged, type Paged } from "../../../lib/pagination";
import type {
  Commande,
  CommandeSummary,
  LigneCommande,
} from "../types/Commande";
import type { CreateCommandeDTO } from "../types/CreateCommandeDTO";

const BASE = "/api/commandes";
const NOT_FOUND = "Cette commande est introuvable.";

interface LigneApi {
  idLigneCommande: number;
  produitId: number;
  reference: string;
  libelle: string;
  quantite: number;
  prix: number;
  total: number;
}

interface CommandeApi {
  idCommande: number;
  numeroInterneCommande: string;
  date: string;
  total: number;
  observations: string | null;
  idClient: number;
  clientNomComplet: string;
  lignes: LigneApi[];
}

interface CommandeListApi {
  idCommande: number;
  numeroInterneCommande: string;
  date: string;
  total: number;
  idClient: number;
  clientNomComplet: string;
}

interface SaveCommandeRequest {
  numeroInterneCommande: string;
  date: string;
  observations: string | null;
  idClient: number;
  lignes: CreateCommandeDTO["lignes"];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

function assertValidCommandeId(id: number): void {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("Identifiant de commande invalide.");
  }
}

function mapLigne(l: LigneApi): LigneCommande {
  return {
    produitId: l.produitId,
    referenceProduit: l.reference,
    libelleProduit: l.libelle,
    quantite: l.quantite,
    prixUnitaire: l.prix,
    sousTotal: l.total ?? round2(l.quantite * l.prix),
  };
}

function mapSummary(c: CommandeListApi | CommandeApi): CommandeSummary {
  return {
    id: c.idCommande,
    numero: c.numeroInterneCommande,
    clientId: c.idClient,
    client: null,
    clientNomComplet: c.clientNomComplet,
    dateCommande: c.date,
    statut: null,
    total: c.total,
  };
}

const mapCommande = (c: CommandeApi): Commande => ({
  ...mapSummary(c),
  observations: c.observations,
  lignes: c.lignes.map(mapLigne),
});

export const commandeService = {
  async list(
    page: number,
    pageSize: number,
    clientId?: number,
  ): Promise<Paged<CommandeSummary>> {
    try {
      const { data } = await apiClient.get<
        CommandeListApi[] | { items: CommandeListApi[]; totalCount: number }
      >(BASE, { params: { page, pageSize, clientId } });
      const paged = normalizePaged(data, page, pageSize);
      return { ...paged, items: paged.items.map(mapSummary) };
    } catch (e) {
      throw toApiError(e);
    }
  },

  async getById(id: number): Promise<Commande> {
    try {
      assertValidCommandeId(id);
      const { data } = await apiClient.get<CommandeApi>(`${BASE}/${id}`);
      return mapCommande(data);
    } catch (e) {
      throw toApiError(e, { notFound: NOT_FOUND });
    }
  },

  async create(dto: CreateCommandeDTO): Promise<void> {
    try {
      const now = new Date();
      const date = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
      ].join("-");
      const numeroInterneCommande = `CMD-${date.replace(/-/g, "")}-${crypto.randomUUID()}`;

      const request: SaveCommandeRequest = {
        numeroInterneCommande,
        date,
        observations: null,
        idClient: dto.clientId,
        lignes: dto.lignes,
      };
      await apiClient.post(BASE, request);
    } catch (e) {
      throw toApiError(e, {
        notFound: "Le client ou un produit sélectionné n’existe plus.",
      });
    }
  },

  async update(id: number, dto: CreateCommandeDTO): Promise<void> {
    try {
      assertValidCommandeId(id);
      const { data: current } = await apiClient.get<CommandeApi>(`${BASE}/${id}`);
      const request: SaveCommandeRequest = {
        numeroInterneCommande: current.numeroInterneCommande,
        date: current.date,
        observations: current.observations,
        idClient: dto.clientId,
        lignes: dto.lignes,
      };
      await apiClient.put(`${BASE}/${id}`, request);
    } catch (e) {
      throw toApiError(e, {
        notFound: NOT_FOUND,
        conflict: "Cette commande ne peut plus être modifiée.",
      });
    }
  },

  async remove(id: number): Promise<void> {
    try {
      assertValidCommandeId(id);
      await apiClient.delete(`${BASE}/${id}`);
    } catch (e) {
      throw toApiError(e, {
        notFound: NOT_FOUND,
        conflict: "Cette commande ne peut plus être supprimée.",
      });
    }
  },
};

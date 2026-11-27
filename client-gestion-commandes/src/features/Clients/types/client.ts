export type Civilite = "M." | "Mme";

/** Payload exact attendu par `POST /api/clients`. */
export interface CreateClientDTO {
  civilite: Civilite;
  nom: string;
  prenom: string;
  adresse: string;
  codePostal: string;
  ville: string;
  pays: string;
  telephone: string;
  email: string;
}

export type UpdateClientDTO = CreateClientDTO;

/** Client tel qu'affiché (l'id est renseigné par l'API). */
export interface Client extends CreateClientDTO {
  id?: number | string;
  photoBase64?: string | null;
}

/** Colonnes triables (query param `sortBy`). */
export type SortableField = "civilite" | "nom" | "prenom" | "email";

/** Filtres par colonne ("" = pas de filtre). */
export interface ClientFilters {
  civilite: Civilite | "";
  nom: string;
  prenom: string;
  email: string;
}

export interface ClientQuery {
  page: number;
  pageSize: number;
  filters: ClientFilters;
  sortBy: SortableField | null;
  desc: boolean;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

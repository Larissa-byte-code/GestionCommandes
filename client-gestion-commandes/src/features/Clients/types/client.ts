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
  photoBase64: string | null;
}

/** Client tel qu'affiché (l'id est renseigné si l'API le renvoie). */
export interface Client extends CreateClientDTO {
  id?: number | string;
}

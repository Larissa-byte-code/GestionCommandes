import type { Client } from "../../Clients/types/client";

export const clientLabel = (c: Pick<Client, "prenom" | "nom">): string =>
  `${c.prenom} ${c.nom}`;

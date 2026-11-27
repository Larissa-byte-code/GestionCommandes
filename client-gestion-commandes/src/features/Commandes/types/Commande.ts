import type { Client } from '../../Clients/types/client'

export interface LigneCommande {
  produitId: number
  referenceProduit: string | null
  libelleProduit: string
  quantite: number
  prixUnitaire: number   // figé au moment de la commande
  sousTotal: number
}

export interface CommandeSummary {
  id: number
  numero: string
  clientId: number
  client: Client | null
  clientNomComplet: string
  dateCommande: string
  statut: string | null
  total: number
}

export interface Commande extends CommandeSummary {
  observations: string | null
  lignes: LigneCommande[]
}
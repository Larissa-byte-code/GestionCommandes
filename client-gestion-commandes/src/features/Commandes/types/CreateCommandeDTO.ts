export interface CreateLigneCommandeDTO {
  produitId: number
  quantite: number
}

export interface CreateCommandeDTO {
  clientId: number
  lignes: CreateLigneCommandeDTO[]
}
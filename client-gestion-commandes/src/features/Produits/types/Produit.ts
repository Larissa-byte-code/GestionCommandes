export interface Produit {
  id: number
  reference: string
  libelle: string
  description: string | null
  prix: number
  visuelBase64: string | null
}


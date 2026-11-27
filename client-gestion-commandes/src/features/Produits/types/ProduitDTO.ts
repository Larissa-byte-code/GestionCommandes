export interface CreateProduitDTO {
  reference: string;
  libelle: string;
  description: string | null;
  prix: number;
  visuelBase64: string | null;
}

export type UpdateProduitDTO = CreateProduitDTO;

export interface ProduitFilters {
  reference?: string;
  libelle?: string;
  page: number;
  pageSize: number;
  sortBy?: "prix";
  desc?: boolean;
}

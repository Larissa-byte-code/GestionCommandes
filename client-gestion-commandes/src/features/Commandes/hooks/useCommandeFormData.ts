import { useAsync } from "../../../lib/useAsync";
import { getClientsForSelect } from "../../Clients/services/clientService"; // ← nom réel de ton fichier
import { produitService } from "../../Produits/services/produitService";

/** Charge les clients et produits sélectionnables dans le formulaire. */
export function useCommandeFormData() {
  const { data, loading, error, reload } = useAsync(async () => {
    const [clients, produits] = await Promise.all([
      getClientsForSelect(),
      produitService.list({ page: 1, pageSize: 200 }),
    ]);
    return { clients, produits: produits.items };
  }, []);

  return {
    clients: data?.clients ?? [],
    produits: data?.produits ?? [],
    loading,
    error,
    reload,
  };
}

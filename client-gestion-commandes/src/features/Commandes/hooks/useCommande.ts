import { useAsync } from "../../../lib/useAsync";
import { commandeService } from "../services/commandeService";

export function useCommande(id: number) {
  return useAsync(() => commandeService.getById(id), [id]);
}

import { useCallback, useState } from "react";
import { createClient } from "../services/clientService";
import type { Client, CreateClientDTO } from "../types/client";

interface UseClientsResult {
  clients: Client[];
  isLoading: boolean;
  error: string | null;
  /** Retourne `true` si la création a réussi. */
  addClient: (client: CreateClientDTO) => Promise<boolean>;
}

export function useClients(): UseClientsResult {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const addClient = useCallback(
    async (dto: CreateClientDTO): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        const created = await createClient(dto);
        setClients((prev) => [created, ...prev]);
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Une erreur inattendue est survenue.",
        );
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return { clients, isLoading, error, addClient };
}

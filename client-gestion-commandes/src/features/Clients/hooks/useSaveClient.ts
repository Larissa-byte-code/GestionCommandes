import { useCallback, useState } from "react";
import * as clientService from "../services/clientService";
import type { CreateClientDTO, UpdateClientDTO } from "../types/client";

const toMessage = (err: unknown): string =>
  err instanceof Error ? err.message : "Une erreur inattendue est survenue.";

/** Création et modification, utilisées par les pages de formulaire. Retournent `true` en cas de succès. */
export function useSaveClient() {
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async (action: () => Promise<unknown>): Promise<boolean> => {
      setIsSaving(true);
      setError(null);
      try {
        await action();
        return true;
      } catch (err) {
        setError(toMessage(err));
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [],
  );

  const createClient = useCallback(
    (dto: CreateClientDTO) => run(() => clientService.createClient(dto)),
    [run],
  );

  const updateClient = useCallback(
    (id: number | string, dto: UpdateClientDTO) =>
      run(() => clientService.updateClient(id, dto)),
    [run],
  );

  return { createClient, updateClient, isSaving, error };
}

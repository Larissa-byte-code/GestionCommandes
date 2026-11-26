import { useEffect, useState } from "react";
import * as clientService from "../services/clientService";
import type { Client } from "../types/client";

interface Settled {
  id: string;
  client: Client | null;
  error: string | null;
}

const toMessage = (err: unknown): string =>
  err instanceof Error ? err.message : "Une erreur inattendue est survenue.";

/** Charge un client par id (utilisé par la page de modification). */
export function useClient(id: string | undefined) {
  const [settled, setSettled] = useState<Settled | null>(null);

  useEffect(() => {
    if (id === undefined) return;
    const controller = new AbortController();

    clientService
      .getClientById(id, controller.signal)
      .then((client) => {
        if (!controller.signal.aborted) setSettled({ id, client, error: null });
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted)
          setSettled({ id, client: null, error: toMessage(err) });
      });

    return () => controller.abort();
  }, [id]);

  if (id === undefined) {
    return {
      client: null,
      isLoading: false,
      error: "Identifiant client manquant.",
    };
  }

  const current = settled?.id === id ? settled : null;
  return {
    client: current?.client ?? null,
    isLoading: current === null,
    error: current?.error ?? null,
  };
}

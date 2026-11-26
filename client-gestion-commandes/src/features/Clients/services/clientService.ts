import type { Client, CreateClientDTO } from "../types/client";

const BASE_URL = "http://localhost:5275/api/clients";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Extrait un message lisible d'une réponse d'erreur (ProblemDetails .NET, {message}, texte brut…). */
function extractErrorMessage(body: string, fallback: string): string {
  if (!body) return fallback;
  try {
    const data: unknown = JSON.parse(body);
    if (isRecord(data)) {
      for (const key of ["detail", "message", "title"]) {
        const value = data[key];
        if (typeof value === "string" && value.length > 0) return value;
      }
    }
    return fallback;
  } catch {
    return body.length < 200 ? body : fallback;
  }
}

export async function createClient(client: CreateClientDTO): Promise<Client> {
  let response: Response;

  try {
    response = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(client),
    });
  } catch {
    throw new ApiError(
      "Impossible de joindre le serveur. Vérifiez que l'API tourne sur le port 5275 (et la configuration CORS).",
      0,
    );
  }

  const text = await response.text();

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(text, `Erreur HTTP ${response.status}`),
      response.status,
    );
  }

  // Le backend peut renvoyer le client créé (avec son id) ou un corps vide.
  if (text) {
    try {
      const data: unknown = JSON.parse(text);
      if (
        isRecord(data) &&
        (typeof data.id === "number" || typeof data.id === "string")
      ) {
        return { ...client, id: data.id };
      }
    } catch {
      // Corps non JSON : on ignore, la création a réussi.
    }
  }

  return { ...client };
}

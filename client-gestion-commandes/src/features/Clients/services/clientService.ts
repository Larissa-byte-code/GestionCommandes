import type {
  Client,
  ClientQuery,
  CreateClientDTO,
  PagedResult,
  UpdateClientDTO,
} from "../types/client";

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

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function readClientId(
  value: Record<string, unknown>,
): number | string | undefined {
  for (const key of ["id", "idClient", "IDClient"]) {
    const id = value[key];
    if (typeof id === "number" || typeof id === "string") return id;
  }
  return undefined;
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

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError("Réponse invalide du serveur.", 502);
  }
}

interface RawResponse {
  text: string;
  headers: Headers;
}

/** Appel HTTP commun : gère réseau, statut HTTP et annulation (AbortError remontée telle quelle). */
async function request(
  url: string,
  init: RequestInit = {},
): Promise<RawResponse> {
  let response: Response;

  try {
    response = await fetch(url, init);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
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

  return { text, headers: response.headers };
}

const clientUrl = (id: number | string): string =>
  `${BASE_URL}/${encodeURIComponent(String(id))}`;

const JSON_HEADERS = { "Content-Type": "application/json" };

/* ----------------------------- Lecture (GET) ----------------------------- */

function buildQueryString({
  page,
  pageSize,
  filters,
  sortBy,
  desc,
}: ClientQuery): string {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("pageSize", String(pageSize));

  if (filters.civilite) params.set("civilite", filters.civilite);
  for (const key of ["nom", "prenom", "email"] as const) {
    const value = filters[key].trim();
    if (value) params.set(key, value);
  }

  if (sortBy) {
    params.set("sortBy", sortBy);
    params.set("desc", String(desc));
  }

  return params.toString();
}

function toClient(value: unknown): Client | null {
  if (!isRecord(value)) return null;

  const id = readClientId(value);
  const photo = asString(value.photoBase64);

  return {
    id,
    civilite: value.civilite === "Mme" ? "Mme" : "M.",
    nom: asString(value.nom),
    prenom: asString(value.prenom),
    adresse: asString(value.adresse),
    codePostal: asString(value.codePostal),
    ville: asString(value.ville),
    pays: asString(value.pays),
    telephone: asString(value.telephone),
    email: asString(value.email),
    photoBase64: photo === "" ? null : photo,
  };
}

/** Accepte un tableau brut ou un objet paginé { items | data | results }. */
function readItems(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (isRecord(data)) {
    for (const key of ["items", "data", "results"]) {
      const value = data[key];
      if (Array.isArray(value)) return value;
    }
  }
  return [];
}

/** Total : header X-Total-Count, sinon { totalCount | total | totalItems }, sinon taille de la page. */
function readTotal(data: unknown, headers: Headers, fallback: number): number {
  const header = headers.get("X-Total-Count");
  if (header !== null && Number.isFinite(Number(header))) return Number(header);
  if (isRecord(data)) {
    for (const key of ["totalCount", "total", "totalItems"]) {
      const value = data[key];
      if (typeof value === "number") return value;
    }
  }
  return fallback;
}

export async function getClients(
  query: ClientQuery,
  signal?: AbortSignal,
): Promise<PagedResult<Client>> {
  const { text, headers } = await request(
    `${BASE_URL}?${buildQueryString(query)}`,
    {
      headers: { Accept: "application/json" },
      signal,
    },
  );

  const data: unknown = text ? parseJson(text) : [];
  const items = readItems(data)
    .map(toClient)
    .filter((client): client is Client => client !== null);

  return { items, totalCount: readTotal(data, headers, items.length) };
}

export async function getClientById(
  id: number | string,
  signal?: AbortSignal,
): Promise<Client> {
  const { text } = await request(clientUrl(id), {
    headers: { Accept: "application/json" },
    signal,
  });

  const client = toClient(text ? parseJson(text) : null);
  if (client === null) throw new ApiError("Client introuvable.", 404);

  return { ...client, id: client.id ?? id };
}

/** Charge les clients pour un <select> (sans filtre ni tri). */
export async function getClientsForSelect(
  signal?: AbortSignal,
): Promise<Client[]> {
  const { text } = await request(`${BASE_URL}?page=1&pageSize=200`, {
    headers: { Accept: "application/json" },
    signal,
  });
  const data: unknown = text ? parseJson(text) : [];
  return readItems(data)
    .map(toClient)
    .filter((client): client is Client => client !== null);
}
/* ------------------------- Écriture (POST / PUT / DELETE) ------------------------- */

export async function createClient(client: CreateClientDTO): Promise<Client> {
  const { text } = await request(BASE_URL, {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(client),
  });

  if (text) {
    try {
      const data: unknown = JSON.parse(text);
      if (isRecord(data)) {
        const id = readClientId(data);
        if (id !== undefined) return { ...client, id };
      }
    } catch {
      // Corps non JSON : la création a réussi, on ignore.
    }
  }
  return { ...client };
}

export async function updateClient(
  id: number | string,
  client: UpdateClientDTO,
): Promise<void> {
  await request(clientUrl(id), {
    method: "PUT",
    headers: JSON_HEADERS,
    body: JSON.stringify(client),
  });
}

export async function deleteClient(id: number | string): Promise<void> {
  await request(clientUrl(id), { method: "DELETE" });
}

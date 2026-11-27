import { isAxiosError } from "axios";

export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  readonly status: number | null;
  readonly fieldErrors: FieldErrors;
  constructor(
    message: string,
    status: number | null,
    fieldErrors: FieldErrors = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface ProblemDetails {
  title?: string;
  detail?: string;
  message?: string;
  errors?: Record<string, string[] | string>;
}

const lowerFirst = (s: string) =>
  s ? s.charAt(0).toLowerCase() + s.slice(1) : s;

export function toApiError(
  error: unknown,
  context: { notFound?: string; conflict?: string } = {},
): ApiError {
  if (error instanceof ApiError) return error;
  if (!isAxiosError<ProblemDetails>(error)) {
    return new ApiError(
      error instanceof Error
        ? error.message
        : "Une erreur inattendue est survenue.",
      null,
    );
  }
  if (!error.response)
    return new ApiError(
      "Impossible de joindre le serveur. Vérifiez votre connexion.",
      null,
    );

  const { status, data } = error.response;
  const fieldErrors: FieldErrors = {};
  if (data?.errors && typeof data.errors === "object") {
    for (const [key, value] of Object.entries(data.errors)) {
      fieldErrors[lowerFirst(key)] = Array.isArray(value)
        ? value.join(" ")
        : String(value);
    }
  }
  const serverMessage = data?.detail ?? data?.message ?? data?.title;

  switch (status) {
    case 400:
      return new ApiError(
        "Certains champs sont invalides. Corrigez-les puis réessayez.",
        status,
        fieldErrors,
      );
    case 404:
      return new ApiError(context.notFound ?? "Élément introuvable.", status);
    case 409:
      return new ApiError(
        context.conflict ??
          serverMessage ??
          "Conflit : cet élément existe déjà.",
        status,
        fieldErrors,
      );
    case 500:
    case 502:
    case 503:
      return new ApiError(
        "Le serveur a rencontré un problème. Réessayez dans un instant.",
        status,
      );
    default:
      return new ApiError(
        serverMessage ?? `Erreur inattendue (${status}).`,
        status,
        fieldErrors,
      );
  }
}

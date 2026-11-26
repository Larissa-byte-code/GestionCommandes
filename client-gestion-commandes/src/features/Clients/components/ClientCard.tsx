import type { Client } from "../types/client";

interface ClientCardProps {
  client: Client;
}

/** Accepte une data URL complète ou une chaîne Base64 brute. */
function toImageSrc(photo: string): string {
  return photo.startsWith("data:") ? photo : `data:image/jpeg;base64,${photo}`;
}

function DefaultAvatar() {
  return (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-500">
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-8 w-8"
        aria-hidden="true"
      >
        <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.42 0-8 2.24-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.76-3.58-5-8-5Z" />
      </svg>
    </div>
  );
}

export function ClientCard({ client }: ClientCardProps) {
  const fullName = `${client.civilite} ${client.prenom} ${client.nom}`;

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <header className="flex items-center gap-4">
        {client.photoBase64 ? (
          <img
            src={toImageSrc(client.photoBase64)}
            alt={fullName}
            className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-indigo-100"
          />
        ) : (
          <DefaultAvatar />
        )}
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-slate-900">
            {fullName}
          </h3>
          {client.id !== undefined && (
            <p className="text-xs text-slate-400">ID : {client.id}</p>
          )}
        </div>
      </header>

      <dl className="space-y-1.5 text-sm text-slate-600">
        <div>
          <dt className="sr-only">Adresse</dt>
          <dd>
            {client.adresse}
            <br />
            {client.codePostal} {client.ville}, {client.pays}
          </dd>
        </div>
        <div>
          <dt className="sr-only">Téléphone</dt>
          <dd>
            <a
              href={`tel:${client.telephone}`}
              className="hover:text-indigo-600"
            >
              {client.telephone}
            </a>
          </dd>
        </div>
        <div>
          <dt className="sr-only">Email</dt>
          <dd className="truncate">
            <a
              href={`mailto:${client.email}`}
              className="hover:text-indigo-600"
            >
              {client.email}
            </a>
          </dd>
        </div>
      </dl>
    </article>
  );
}

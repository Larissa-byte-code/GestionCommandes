import type { Client } from "../types/client";
import { ClientCard } from "./ClientCard";

interface ClientListProps {
  clients: Client[];
}

export function ClientList({ clients }: ClientListProps) {
  if (clients.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
        <p className="text-sm text-slate-500">
          Aucun client ajouté pour le moment. Remplissez le formulaire pour en
          créer un.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {clients.map((client, index) => (
        <li key={client.id ?? `${client.email}-${index}`}>
          <ClientCard client={client} />
        </li>
      ))}
    </ul>
  );
}

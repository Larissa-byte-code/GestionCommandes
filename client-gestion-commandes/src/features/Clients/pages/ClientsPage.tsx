import { useState } from "react";
import { ClientForm } from "../components/ClientForm";
import { ClientList } from "../components/ClientList";
import { useClients } from "../hooks/useClients";
import type { CreateClientDTO } from "../types/client";

export function ClientsPage() {
  const { clients, isLoading, error, addClient } = useClients();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (dto: CreateClientDTO): Promise<boolean> => {
    setSuccessMessage(null);
    const success = await addClient(dto);
    if (success) {
      setSuccessMessage(`Le client ${dto.prenom} ${dto.nom} a bien été créé.`);
    }
    return success;
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Gestion des clients
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Créez un client et retrouvez ci-dessous ceux ajoutés durant cette
            session.
          </p>
        </header>

        {successMessage && (
          <div
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {successMessage}
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <section className="mx-auto max-w-3xl">
          <ClientForm onSubmit={handleSubmit} isLoading={isLoading} />
        </section>

        <section aria-labelledby="clients-title" className="space-y-4">
          <h2
            id="clients-title"
            className="text-lg font-semibold text-slate-900"
          >
            Clients ajoutés ({clients.length})
          </h2>
          <ClientList clients={clients} />
        </section>
      </div>
    </main>
  );
}

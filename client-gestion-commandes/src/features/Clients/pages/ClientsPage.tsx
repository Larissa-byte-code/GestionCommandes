import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { ClientDetailsDialog } from "../components/ClientDetailsDialog";
import { ClientList } from "../components/ClientList";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { Pagination } from "../components/Pagination";
import { readFlash } from "../flash";
import { useClients } from "../hooks/useClients";
import { clientPaths } from "../paths";
import type { Client } from "../types/client";

const fullName = (client: { prenom: string; nom: string }): string =>
  `${client.prenom} ${client.nom}`;

export function ClientsPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    clients,
    totalCount,
    totalPages,
    page,
    pageSize,
    filters,
    sortBy,
    desc,
    hasActiveFilters,
    isLoading,
    isMutating,
    error,
    actionError,
    setFilter,
    resetFilters,
    toggleSort,
    setPage,
    setPageSize,
    reload,
    removeClient,
    clearActionError,
  } = useClients();

  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [clientToView, setClientToView] = useState<Client | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(() =>
    readFlash(location.state),
  );

  // Consomme le message flash : il ne doit pas réapparaître au rafraîchissement de la page.
  useEffect(() => {
    if (readFlash(location.state) !== null) {
      navigate(location.pathname + location.search, {
        replace: true,
        state: null,
      });
    }
  }, [location, navigate]);

  /* -------------------------------- Navigation -------------------------------- */

  const goToCreate = () => navigate(clientPaths.create);

  const goToEdit = (client: Client) => {
    if (client.id === undefined) return;
    navigate(clientPaths.edit(client.id));
  };

  /* -------------------------------- Suppression -------------------------------- */

  const askDelete = (client: Client) => {
    setSuccessMessage(null);
    clearActionError();
    setClientToDelete(client);
  };

  const cancelDelete = useCallback(() => {
    if (!isMutating) setClientToDelete(null);
  }, [isMutating]);

  const confirmDelete = async () => {
    if (clientToDelete === null || clientToDelete.id === undefined) return;

    const name = fullName(clientToDelete);
    const ok = await removeClient(clientToDelete.id);
    if (ok) setSuccessMessage(`Le client ${name} a bien été supprimé.`);
    setClientToDelete(null); // en cas d'échec, l'erreur s'affiche dans la bannière
  };

  /* ----------------------------------- Rendu ----------------------------------- */

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Gestion des clients
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Recherchez, triez, modifiez ou supprimez vos clients.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => {
                navigate("/produits");
              }}
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              Voir produits
            </button>
            <button
              type="button"
              onClick={goToCreate}
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              + Nouveau client
            </button>
          </div>
        </header>

        {successMessage && (
          <div
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {successMessage}
          </div>
        )}

        {actionError && clientToDelete === null && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {actionError}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={reload}
              className="font-semibold underline"
            >
              Réessayer
            </button>
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <ClientList
            clients={clients}
            isLoading={isLoading}
            filters={filters}
            sortBy={sortBy}
            desc={desc}
            hasActiveFilters={hasActiveFilters}
            onFilterChange={setFilter}
            onSortToggle={toggleSort}
            onResetFilters={resetFilters}
            onView={setClientToView}
            onEdit={goToEdit}
            onDelete={askDelete}
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={pageSize}
            disabled={isLoading}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </section>
      </div>

      {clientToView !== null && (
        <ClientDetailsDialog
          client={clientToView}
          onClose={() => setClientToView(null)}
          onViewOrders={() => {
            const clientId = Number(clientToView.id);
            setClientToView(null);
            navigate(
              Number.isSafeInteger(clientId) && clientId > 0
                ? `/commandes?clientId=${clientId}`
                : "/commandes",
            );
          }}
          onEdit={() => {
            const client = clientToView;
            setClientToView(null);
            goToEdit(client);
          }}
        />
      )}

      {clientToDelete !== null && (
        <ConfirmDialog
          title="Supprimer ce client ?"
          message={
            <p>
              Voulez-vous vraiment supprimer{" "}
              <strong className="text-slate-900">
                {clientToDelete.civilite} {fullName(clientToDelete)}
              </strong>{" "}
              ? Cette action est irréversible.
            </p>
          }
          confirmLabel="Supprimer"
          isLoading={isMutating}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      )}
    </main>
  );
}

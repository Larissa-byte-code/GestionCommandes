import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { Pagination } from "../../../components/ui/Pagination";
import { useToast } from "../../../components/ui/Toast";
import { CommandeTable } from "../components/CommandeTable";
import { useCommandeMutations } from "../hooks/useCommandeMutations";
import { useCommandes } from "../hooks/useCommandes";
import type { CommandeSummary } from "../types/Commande";

function getClientId(value: string | null): number | undefined {
  if (value === null) return undefined;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : undefined;
}

export function CommandesPage() {
  const [searchParams] = useSearchParams();
  const clientId = getClientId(searchParams.get("clientId"));
  const list = useCommandes(clientId);
  const mutations = useCommandeMutations();
  const toast = useToast();
  const [toDelete, setToDelete] = useState<CommandeSummary | null>(null);

  async function confirmDelete() {
    if (!toDelete) return;
    const result = await mutations.remove(toDelete.id);
    if (result.ok) {
      toast.success(`Commande ${toDelete.numero} supprimée.`);
      if (list.commandes.length === 1 && list.page > 1)
        list.setPage(list.page - 1);
      else list.reload();
    } else {
      toast.error(result.message);
    }
    setToDelete(null);
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
              Gestion commerciale
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {clientId ? `Commandes du client #${clientId}` : "Commandes"}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {clientId
                ? "Consultez et gérez les commandes de ce client."
                : "Suivez les commandes de vos clients et consultez leurs détails."}
            </p>
          </div>
          <Link
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            to={
              clientId
                ? `/commandes/nouvelle?clientId=${clientId}`
                : "/commandes/nouvelle"
            }
          >
            + Nouvelle commande
          </Link>
        </header>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {clientId ? "Commandes de ce client" : "Toutes les commandes"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Consultez les commandes et leur statut.
              </p>
            </div>
            <div className="flex items-center gap-4">
              {clientId && (
                <Link
                  to="/commandes"
                  className="text-sm font-medium text-indigo-600 hover:underline"
                >
                  Toutes les commandes
                </Link>
              )}
              {!list.loading && !list.error && (
                <span className="text-sm text-slate-500">
                  {list.totalCount} commande{list.totalCount === 1 ? "" : "s"}
                </span>
              )}
            </div>
          </div>

          {list.loading && list.commandes.length === 0 ? (
            <div className="flex items-center justify-center gap-3 px-6 py-16 text-sm text-slate-600" role="status">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
              Chargement des commandes…
            </div>
          ) : list.error ? (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-center" role="alert">
              <p className="text-sm text-red-700">{list.error}</p>
              <button
                type="button"
                onClick={list.reload}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                Réessayer
              </button>
            </div>
          ) : list.commandes.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <span aria-hidden="true" className="text-2xl">+</span>
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                {clientId
                  ? "Aucune commande pour ce client"
                  : "Aucune commande pour le moment"}
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                {clientId
                  ? "Créez une commande pour commencer à suivre les achats de ce client."
                  : "Créez une commande pour commencer à suivre les achats de vos clients."}
              </p>
              <Link
                className="mt-5 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                to={
                  clientId
                    ? `/commandes/nouvelle?clientId=${clientId}`
                    : "/commandes/nouvelle"
                }
              >
                {clientId ? "Créer une commande" : "Créer la première commande"}
              </Link>
            </div>
          ) : (
            <>
              <div className={list.loading ? "opacity-60 transition-opacity" : undefined}>
                <CommandeTable
                  commandes={list.commandes}
                  onDelete={setToDelete}
                  clientId={clientId}
                />
              </div>
              <Pagination
                page={list.page}
                pageSize={list.pageSize}
                totalCount={list.totalCount}
                onPageChange={list.setPage}
                onPageSizeChange={list.setPageSize}
              />
            </>
          )}
        </section>
      </div>
      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cette commande ?"
        message={
          toDelete
            ? `La commande ${toDelete.numero} sera définitivement supprimée.`
            : ""
        }
        loading={mutations.submitting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </main>
  );
}

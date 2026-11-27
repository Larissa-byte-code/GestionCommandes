import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../../../components/ui/Button";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { Pagination } from "../../../components/ui/Pagination";
import { useToast } from "../../../components/ui/Toast";
import { ProduitTable } from "../components/ProduitTable";
import { useProduitMutations } from "../hooks/useProduitMutations";
import { useProduits } from "../hooks/useProduits";
import type { Produit } from "../types/Produit";

const INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

export function ProduitsPage() {
  const list = useProduits();
  const mutations = useProduitMutations();
  const toast = useToast();
  const [toDelete, setToDelete] = useState<Produit | null>(null);

  async function confirmDelete() {
    if (!toDelete) return;
    const result = await mutations.remove(toDelete.id);
    if (result.ok) {
      toast.success(`Produit « ${toDelete.libelle} » supprimé.`);
      if (list.produits.length === 1 && list.page > 1)
        list.setPage(list.page - 1);
      else list.reload();
    } else {
      toast.error(result.message);
      list.reload();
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
              Produits
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Gérez votre catalogue, vos références et vos tarifs.
            </p>
          </div>
          <Link
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            to="/produits/nouveau"
          >
            + Nouveau produit
          </Link>
        </header>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Catalogue produits
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Recherchez et triez les produits disponibles.
                </p>
              </div>
              {!list.loading && !list.error && (
                <span className="text-sm text-slate-500">
                  {list.totalCount} produit{list.totalCount === 1 ? "" : "s"}
                </span>
              )}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
              <div>
                <label
                  htmlFor="f-reference"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Référence
                </label>
                <input
                  id="f-reference"
                  className={INPUT_CLASS}
                  value={list.reference}
                  onChange={(e) => list.setReference(e.target.value)}
                  placeholder="ex. PROD"
                />
              </div>
              <div>
                <label
                  htmlFor="f-libelle"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Libellé
                </label>
                <input
                  id="f-libelle"
                  className={INPUT_CLASS}
                  value={list.libelle}
                  onChange={(e) => list.setLibelle(e.target.value)}
                  placeholder="ex. souris"
                />
              </div>
              {list.hasFilters && (
                <div className="sm:col-span-2 sm:flex sm:justify-end">
                  <Button
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    onClick={list.resetFilters}
                  >
                    Réinitialiser les filtres
                  </Button>
                </div>
              )}
            </div>
          </div>

          {list.loading && list.produits.length === 0 ? (
            <div
              className="flex items-center justify-center gap-3 px-6 py-16 text-sm text-slate-600"
              role="status"
            >
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
              Chargement des produits…
            </div>
          ) : list.error ? (
            <div
              className="flex flex-col items-center gap-3 px-6 py-12 text-center"
              role="alert"
            >
              <p className="text-sm text-red-700">{list.error}</p>
              <button
                type="button"
                onClick={list.reload}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                Réessayer
              </button>
            </div>
          ) : list.produits.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <span aria-hidden="true" className="text-2xl">◇</span>
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                {list.hasFilters
                  ? "Aucun produit ne correspond à votre recherche"
                  : "Aucun produit pour le moment"}
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                {list.hasFilters
                  ? "Essayez de modifier ou de réinitialiser vos filtres."
                  : "Ajoutez votre premier produit pour commencer à construire votre catalogue."}
              </p>
              {!list.hasFilters && (
                <Link
                  className="mt-5 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  to="/produits/nouveau"
                >
                  Créer le premier produit
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className={list.loading ? "opacity-60 transition-opacity" : undefined}>
                <ProduitTable
                  produits={list.produits}
                  priceSort={list.priceSort}
                  onTogglePriceSort={list.togglePriceSort}
                  onDelete={setToDelete}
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
        title="Supprimer ce produit ?"
        message={
          toDelete
            ? `« ${toDelete.libelle} » (${toDelete.reference}) sera définitivement supprimé.`
            : ""
        }
        loading={mutations.submitting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </main>
  );
}

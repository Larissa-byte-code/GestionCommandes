import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../../../components/ui/Button";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { Field } from "../../../components/ui/Field";
import { Pagination } from "../../../components/ui/Pagination";
import {
  EmptyState,
  ErrorState,
  Loading,
} from "../../../components/ui/StateViews";
import { useToast } from "../../../components/ui/Toast";
import { ProduitTable } from "../components/ProduitTable";
import { useProduitMutations } from "../hooks/useProduitMutations";
import { useProduits } from "../hooks/useProduits";
import type { Produit } from "../types/Produit";

export function ProduitsPage() {
  const list = useProduits();
  const mutations = useProduitMutations();
  const toast = useToast();
  const [toDelete, setToDelete] = useState<Produit | null>(null);

  async function confirmDelete() {
    if (!toDelete) return;
    const result = await mutations.remove(toDelete.id);
    if (result.ok) {
      toast.success(`Produit Â« ${toDelete.libelle} Â» supprimÃ©.`);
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
    <>
      <div className="page-head">
        <div>
          <h1>Produits</h1>
          <p>GÃ©rez votre catalogue.</p>
        </div>
        <Link className="btn btn--primary" to="/produits/nouveau">
          Nouveau produit
        </Link>
      </div>

      <div className="card">
        <div className="toolbar">
          <Field id="f-reference" label="RÃ©fÃ©rence">
            <input
              id="f-reference"
              className="input"
              value={list.reference}
              onChange={(e) => list.setReference(e.target.value)}
              placeholder="ex. PROD"
            />
          </Field>
          <Field id="f-libelle" label="LibellÃ©">
            <input
              id="f-libelle"
              className="input"
              value={list.libelle}
              onChange={(e) => list.setLibelle(e.target.value)}
              placeholder="ex. souris"
            />
          </Field>
          {list.hasFilters && (
            <Button onClick={list.resetFilters}>RÃ©initialiser</Button>
          )}
        </div>

        {list.loading && list.produits.length === 0 ? (
          <Loading label="Chargement des produitsâ€¦" />
        ) : list.error ? (
          <ErrorState message={list.error} onRetry={list.reload} />
        ) : list.produits.length === 0 ? (
          <EmptyState
            title={
              list.hasFilters
                ? "Aucun produit ne correspond Ã  votre recherche."
                : "Aucun produit pour le moment."
            }
          >
            {!list.hasFilters && (
              <Link className="btn btn--primary" to="/produits/nouveau">
                CrÃ©er le premier produit
              </Link>
            )}
          </EmptyState>
        ) : (
          <>
            <div style={{ opacity: list.loading ? 0.6 : 1 }}>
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
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer ce produit ?"
        message={
          toDelete
            ? `Â« ${toDelete.libelle} Â» (${toDelete.reference}) sera dÃ©finitivement supprimÃ©.`
            : ""
        }
        loading={mutations.submitting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Button } from "../../../components/ui/Button";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { useToast } from "../../../components/ui/Toast";
import { ProduitDetails } from "../components/ProduitDetails";
import { useProduit } from "../hooks/useProduit";
import { useProduitMutations } from "../hooks/useProduitMutations";

export function ProduitDetailsPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const toast = useToast();
  const { data: produit, loading, error, reload } = useProduit(id);
  const { remove, submitting } = useProduitMutations();
  const [confirming, setConfirming] = useState(false);

  async function handleDelete() {
    const result = await remove(id);
    if (result.ok) {
      toast.success("Produit supprimé.");
      navigate("/produits");
    } else {
      toast.error(result.message);
      setConfirming(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/produits"
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
        >
          <span aria-hidden="true">←</span> Retour aux produits
        </Link>

        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
              Détail du produit
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {produit?.libelle ?? "Produit"}
            </h1>
            {produit && (
              <p className="mt-2 font-mono text-sm text-slate-500">
                Référence : {produit.reference}
              </p>
            )}
          </div>
          {produit && (
            <div className="flex flex-wrap gap-3">
              <Link
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                to={`/produits/${id}/modifier`}
              >
                Modifier
              </Link>
              <Button
                variant="danger"
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-300"
                onClick={() => setConfirming(true)}
              >
                Supprimer
              </Button>
            </div>
          )}
        </header>

        {loading ? (
          <div
            className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-sm text-slate-600 shadow-sm"
            role="status"
          >
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            Chargement du produit…
          </div>
        ) : error || !produit ? (
          <div
            className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center"
            role="alert"
          >
            <p className="text-sm text-red-800">
              {error ?? "Produit introuvable."}
            </p>
            <Button
              className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300"
              onClick={reload}
            >
              Réessayer
            </Button>
          </div>
        ) : (
          <ProduitDetails produit={produit} />
        )}
      </div>
      <ConfirmDialog
        open={confirming}
        title="Supprimer ce produit ?"
        message="Cette action est définitive."
        loading={submitting}
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </main>
  );
}

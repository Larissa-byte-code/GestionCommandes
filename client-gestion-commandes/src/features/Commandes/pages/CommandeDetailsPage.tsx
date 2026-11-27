import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { Button } from "../../../components/ui/Button";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { useToast } from "../../../components/ui/Toast";
import { CommandeDetails } from "../components/CommandeDetails";
import { useCommande } from "../hooks/useCommande";
import { useCommandeMutations } from "../hooks/useCommandeMutations";

export function CommandeDetailsPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get("clientId");
  const query = clientId ? `?clientId=${encodeURIComponent(clientId)}` : "";
  const listPath = `/commandes${query}`;
  const toast = useToast();
  const { data: commande, loading, error, reload } = useCommande(id);
  const { remove, submitting } = useCommandeMutations();
  const [confirming, setConfirming] = useState(false);

  async function handleDelete() {
    const result = await remove(id);
    if (result.ok) {
      toast.success("Commande supprimée.");
      navigate(listPath);
    } else {
      toast.error(result.message);
      setConfirming(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to={listPath}
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
        >
          <span aria-hidden="true">←</span> Retour aux commandes
        </Link>

        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
              Détail de commande
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {commande ? commande.numero : "Commande"}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Informations sur le client et les produits commandés.
            </p>
          </div>
          {commande && (
            <div className="flex flex-wrap gap-3">
              <Link
                to={`/commandes/${id}/modifier${query}`}
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                Modifier
              </Link>
              <Button
                variant="danger"
                className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 shadow-sm transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-300"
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
            Chargement de la commande…
          </div>
        ) : error || !commande ? (
          <div
            className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center"
            role="alert"
          >
            <p className="text-sm text-red-800">
              {error ?? "Commande introuvable."}
            </p>
            <Button
              className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300"
              onClick={reload}
            >
              Réessayer
            </Button>
          </div>
        ) : (
          <CommandeDetails commande={commande} />
        )}
      </div>
      <ConfirmDialog
        open={confirming}
        title="Supprimer cette commande ?"
        message="Cette action est définitive."
        loading={submitting}
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </main>
  );
}

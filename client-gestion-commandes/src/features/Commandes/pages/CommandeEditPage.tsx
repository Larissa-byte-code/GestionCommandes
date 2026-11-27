import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useToast } from "../../../components/ui/Toast";
import { CommandeForm } from "../components/CommandeForm";
import { useCommande } from "../hooks/useCommande";
import { useCommandeFormData } from "../hooks/useCommandeFormData";
import { useCommandeMutations } from "../hooks/useCommandeMutations";
import type { CreateCommandeDTO } from "../types/CreateCommandeDTO";

export function CommandeEditPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get("clientId");
  const query = clientId ? `?clientId=${encodeURIComponent(clientId)}` : "";
  const createProductPath = `/produits/nouveau?returnTo=${encodeURIComponent(
    `/commandes/${id}/modifier${query}`,
  )}`;
  const toast = useToast();
  const commande = useCommande(id);
  const data = useCommandeFormData();
  const { update, submitting, error } = useCommandeMutations();

  async function handleSubmit(dto: CreateCommandeDTO) {
    if ((await update(id, dto)).ok) {
      toast.success("Commande mise à jour.");
      navigate(`/commandes/${id}${query}`);
    }
  }

  const loadError = commande.error ?? data.error;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
        <Link
          to={commande.data ? `/commandes/${id}${query}` : `/commandes${query}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
        >
          <span aria-hidden="true">←</span>{" "}
          {commande.data ? "Retour à la commande" : "Retour aux commandes"}
        </Link>

        <header>
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
            Gestion commerciale
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Modifier la commande
          </h1>
          {commande.data && (
            <p className="mt-2 text-sm text-slate-600">
              {commande.data.numero} · Modifiez le client, les produits ou les
              quantités.
            </p>
          )}
        </header>

        {commande.loading || data.loading ? (
          <div
            className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-sm text-slate-600 shadow-sm"
            role="status"
          >
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            Chargement de la commande…
          </div>
        ) : loadError || !commande.data ? (
          <div
            className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center"
            role="alert"
          >
            <p className="text-sm text-red-800">
              {loadError ?? "Commande introuvable."}
            </p>
            <button
              type="button"
              onClick={() => {
                commande.reload();
                data.reload();
              }}
              className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300"
            >
              Réessayer
            </button>
          </div>
        ) : data.produits.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <span aria-hidden="true" className="text-xl">!</span>
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Aucun produit disponible
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-600">
              Ajoutez un produit au catalogue avant de modifier cette commande.
            </p>
            <Link
              to={createProductPath}
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              Créer un produit
            </Link>
          </div>
        ) : (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <CommandeForm
              initial={commande.data}
              clients={data.clients}
              produits={data.produits}
              submitting={submitting}
              error={error}
              onSubmit={handleSubmit}
              onCancel={() => navigate(`/commandes/${id}${query}`)}
            />
          </section>
        )}
      </div>
    </main>
  );
}

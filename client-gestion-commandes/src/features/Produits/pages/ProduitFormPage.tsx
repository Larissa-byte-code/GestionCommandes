import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useToast } from "../../../components/ui/Toast";
import { ProduitForm } from "../components/ProduitForm";
import { useProduit } from "../hooks/useProduit";
import { useProduitMutations } from "../hooks/useProduitMutations";
import type { CreateProduitDTO } from "../types/ProduitDTO";

export function ProduitCreatePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const { create, submitting, error, fieldErrors } = useProduitMutations();

  const requestedReturnTo = searchParams.get("returnTo");
  const isNewOrderPath =
    requestedReturnTo === "/commandes/nouvelle" ||
    requestedReturnTo?.startsWith("/commandes/nouvelle?");
  const isEditOrderPath = /^\/commandes\/\d+\/modifier(?:\?.*)?$/.test(
    requestedReturnTo ?? "",
  );
  const returnTo =
    requestedReturnTo && (isNewOrderPath || isEditOrderPath)
      ? requestedReturnTo
      : "/produits";

  async function handleSubmit(dto: CreateProduitDTO) {
    if ((await create(dto)).ok) {
      toast.success("Produit créé avec succès.");
      navigate(returnTo);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
        <Link
          to={returnTo}
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
        >
          <span aria-hidden="true">←</span> Retour aux produits
        </Link>
        <header>
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
            Gestion du catalogue
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Nouveau produit
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Renseignez les informations du produit à ajouter au catalogue.
          </p>
        </header>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <ProduitForm
            submitting={submitting}
            error={error}
            serverFieldErrors={fieldErrors}
            onSubmit={handleSubmit}
            onCancel={() => navigate("/produits")}
          />
        </section>
      </div>
    </main>
  );
}

export function ProduitEditPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const toast = useToast();
  const { data: produit, loading, error: loadError, reload } = useProduit(id);
  const { update, submitting, error, fieldErrors } = useProduitMutations();

  async function handleSubmit(dto: CreateProduitDTO) {
    if ((await update(id, dto)).ok) {
      toast.success("Produit mis à jour.");
      navigate(`/produits/${id}`);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
        <Link
          to={produit ? `/produits/${id}` : "/produits"}
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
        >
          <span aria-hidden="true">←</span>{" "}
          {produit ? "Retour au produit" : "Retour aux produits"}
        </Link>
        <header>
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
            Gestion du catalogue
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Modifier le produit
          </h1>
          {produit && (
            <p className="mt-2 text-sm text-slate-600">{produit.libelle}</p>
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
        ) : loadError || !produit ? (
          <div
            className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center"
            role="alert"
          >
            <p className="text-sm text-red-800">
              {loadError ?? "Produit introuvable."}
            </p>
            <button
              type="button"
              onClick={reload}
              className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300"
            >
              Réessayer
            </button>
          </div>
        ) : (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <ProduitForm
              initial={produit}
              submitting={submitting}
              error={error}
              serverFieldErrors={fieldErrors}
              onSubmit={handleSubmit}
              onCancel={() => navigate(`/produits/${id}`)}
            />
          </section>
        )}
      </div>
    </main>
  );
}

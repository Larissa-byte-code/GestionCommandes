import { Link, useNavigate, useParams } from "react-router";
import { ErrorState, Loading } from "../../../components/ui/StateViews";
import { useToast } from "../../../components/ui/Toast";
import { ProduitForm } from "../components/ProduitForm";
import { useProduit } from "../hooks/useProduit";
import { useProduitMutations } from "../hooks/useProduitMutations";
import type { CreateProduitDTO } from "../types/ProduitDTO";

export function ProduitCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { create, submitting, error, fieldErrors } = useProduitMutations();

  async function handleSubmit(dto: CreateProduitDTO) {
    if ((await create(dto)).ok) {
      toast.success("Produit crÃ©Ã© avec succÃ¨s.");
      navigate("/produits");
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Nouveau produit</h1>
        <Link to="/produits">â† Retour Ã  la liste</Link>
      </div>
      <ProduitForm
        submitting={submitting}
        error={error}
        serverFieldErrors={fieldErrors}
        onSubmit={handleSubmit}
        onCancel={() => navigate("/produits")}
      />
    </>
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
      toast.success("Produit mis Ã  jour.");
      navigate(`/produits/${id}`);
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Modifier le produit</h1>
        <Link to="/produits">â† Retour Ã  la liste</Link>
      </div>
      {loading ? (
        <Loading />
      ) : loadError || !produit ? (
        <div className="card">
          <ErrorState
            message={loadError ?? "Produit introuvable."}
            onRetry={reload}
          />
        </div>
      ) : (
        <ProduitForm
          initial={produit}
          submitting={submitting}
          error={error}
          serverFieldErrors={fieldErrors}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/produits/${id}`)}
        />
      )}
    </>
  );
}

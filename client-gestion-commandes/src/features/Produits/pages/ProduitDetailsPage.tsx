import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Button } from "../../../components/ui/Button";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { ErrorState, Loading } from "../../../components/ui/StateViews";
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
      toast.success("Produit supprimÃ©.");
      navigate("/produits");
    } else {
      toast.error(result.message);
      setConfirming(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{produit?.libelle ?? "DÃ©tail du produit"}</h1>
          <Link to="/produits">â† Retour Ã  la liste</Link>
        </div>
        {produit && (
          <div className="actions">
            <Link className="btn" to={`/produits/${id}/modifier`}>
              Modifier
            </Link>
            <Button variant="danger" onClick={() => setConfirming(true)}>
              Supprimer
            </Button>
          </div>
        )}
      </div>
      {loading ? (
        <Loading />
      ) : error || !produit ? (
        <div className="card">
          <ErrorState
            message={error ?? "Produit introuvable."}
            onRetry={reload}
          />
        </div>
      ) : (
        <ProduitDetails produit={produit} />
      )}
      <ConfirmDialog
        open={confirming}
        title="Supprimer ce produit ?"
        message="Cette action est dÃ©finitive."
        loading={submitting}
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}

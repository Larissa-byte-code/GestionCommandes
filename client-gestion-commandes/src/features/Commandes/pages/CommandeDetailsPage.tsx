import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Button } from "../../../components/ui/Button";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { ErrorState, Loading } from "../../../components/ui/StateViews";
import { useToast } from "../../../components/ui/Toast";
import { CommandeDetails } from "../components/CommandeDetails";
import { useCommande } from "../hooks/useCommande";
import { useCommandeMutations } from "../hooks/useCommandeMutations";

export function CommandeDetailsPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const toast = useToast();
  const { data: commande, loading, error, reload } = useCommande(id);
  const { remove, submitting } = useCommandeMutations();
  const [confirming, setConfirming] = useState(false);

  async function handleDelete() {
    const result = await remove(id);
    if (result.ok) {
      toast.success("Commande supprimÃ©e.");
      navigate("/commandes");
    } else {
      toast.error(result.message);
      setConfirming(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>
            {commande ? `Commande ${commande.numero}` : "DÃ©tail de la commande"}
          </h1>
          <Link to="/commandes">â† Retour Ã  la liste</Link>
        </div>
        {commande && (
          <Button variant="danger" onClick={() => setConfirming(true)}>
            Supprimer
          </Button>
        )}
      </div>
      {loading ? (
        <Loading />
      ) : error || !commande ? (
        <div className="card">
          <ErrorState
            message={error ?? "Commande introuvable."}
            onRetry={reload}
          />
        </div>
      ) : (
        <CommandeDetails commande={commande} />
      )}
      <ConfirmDialog
        open={confirming}
        title="Supprimer cette commande ?"
        message="Cette action est dÃ©finitive."
        loading={submitting}
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}

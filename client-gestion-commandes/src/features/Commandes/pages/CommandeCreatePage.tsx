import { Link, useNavigate } from "react-router";
import { ErrorState, Loading } from "../../../components/ui/StateViews";
import { useToast } from "../../../components/ui/Toast";
import { CommandeForm } from "../components/CommandeForm";
import { useCommandeFormData } from "../hooks/useCommandeFormData";
import { useCommandeMutations } from "../hooks/useCommandeMutations";
import type { CreateCommandeDTO } from "../types/CreateCommandeDTO";

export function CommandeCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const data = useCommandeFormData();
  const { create, submitting, error } = useCommandeMutations();

  async function handleSubmit(dto: CreateCommandeDTO) {
    if ((await create(dto)).ok) {
      toast.success("Commande crÃ©Ã©e avec succÃ¨s.");
      navigate("/commandes");
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Nouvelle commande</h1>
        <Link to="/commandes">â† Retour Ã  la liste</Link>
      </div>
      {data.loading ? (
        <Loading />
      ) : data.error ? (
        <div className="card">
          <ErrorState message={data.error} onRetry={data.reload} />
        </div>
      ) : (
        <CommandeForm
          clients={data.clients}
          produits={data.produits}
          submitting={submitting}
          error={error}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/commandes")}
        />
      )}
    </>
  );
}

import { useNavigate, useParams } from "react-router";
import { ClientForm } from "../components/ClientForm";
import { ClientFormLayout } from "../components/ClientFormLayout";
import type { FlashState } from "../flash";
import { useClient } from "../hooks/useClient";
import { useSaveClient } from "../hooks/useSaveClient";
import { clientPaths } from "../paths";
import type { CreateClientDTO } from "../types/client";

export function ClientEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { client, isLoading, error: loadError } = useClient(id);
  const { updateClient, isSaving, error: saveError } = useSaveClient();

  const goToList = () => navigate(clientPaths.list);

  const handleSubmit = async (dto: CreateClientDTO): Promise<boolean> => {
    if (id === undefined) return false;

    const ok = await updateClient(id, dto);
    if (ok) {
      const state: FlashState = { flash: `Le client ${dto.prenom} ${dto.nom} a bien été modifié.` };
      navigate(clientPaths.list, { state });
    }
    return ok;
  };

  return (
    <ClientFormLayout title="Modifier le client" error={loadError ?? saveError}>
      {isLoading && <p className="text-sm text-slate-500">Chargement du client…</p>}
      {client && (
        <ClientForm
          initialClient={client}
          submitLabel="Enregistrer les modifications"
          isLoading={isSaving}
          onSubmit={handleSubmit}
          onCancel={goToList}
        />
      )}
    </ClientFormLayout>
  );
}
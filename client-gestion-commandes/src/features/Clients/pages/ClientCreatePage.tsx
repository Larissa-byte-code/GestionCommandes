import { useNavigate } from "react-router";
import { ClientForm } from "../components/ClientForm";
import { ClientFormLayout } from "../components/ClientFormLayout";
import type { FlashState } from "../flash";
import { useSaveClient } from "../hooks/useSaveClient";
import { clientPaths } from "../paths";
import type { CreateClientDTO } from "../types/client";

export function ClientCreatePage() {
  const navigate = useNavigate();
  const { createClient, isSaving, error } = useSaveClient();

  const goToList = () => navigate(clientPaths.list);

  const handleSubmit = async (dto: CreateClientDTO): Promise<boolean> => {
    const ok = await createClient(dto);
    if (ok) {
      const state: FlashState = {
        flash: `Le client ${dto.prenom} ${dto.nom} a bien été créé.`,
      };
      navigate(clientPaths.list, { state });
    }
    return ok;
  };

  return (
    <ClientFormLayout title="Nouveau client" error={error}>
      <ClientForm
        submitLabel="Créer le client"
        isLoading={isSaving}
        onSubmit={handleSubmit}
        onCancel={goToList}
      />
    </ClientFormLayout>
  );
}

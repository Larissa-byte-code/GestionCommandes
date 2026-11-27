import type { Client } from "../types/client";
import { Modal } from "./Modal";

interface ClientDetailsDialogProps {
  client: Client;
  onClose: () => void;
  onViewOrders: () => void;
  onEdit: () => void;
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm text-slate-900">{value || "—"}</dd>
    </div>
  );
}

export function ClientDetailsDialog({
  client,
  onClose,
  onViewOrders,
  onEdit,
}: ClientDetailsDialogProps) {
  const fullName = `${client.civilite} ${client.prenom} ${client.nom}`;
  const photoSrc = client.photoBase64
    ? client.photoBase64.startsWith("data:")
      ? client.photoBase64
      : `data:image/jpeg;base64,${client.photoBase64}`
    : null;

  return (
    <Modal title="Détails du client" onClose={onClose}>
      <div className="mb-6 flex items-center gap-4">
        {photoSrc ? (
          <img
            src={photoSrc}
            alt=""
            className="h-16 w-16 rounded-full object-cover ring-1 ring-slate-200"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xl font-semibold text-indigo-600"
          >
            {`${client.prenom.charAt(0)}${client.nom.charAt(0)}`.toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold text-slate-900">
            {fullName}
          </h3>
          {client.id !== undefined && (
            <p className="text-sm text-slate-500">ID : {client.id}</p>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
        <Detail label="Email" value={client.email} />
        <Detail label="Téléphone" value={client.telephone} />
        <Detail label="Adresse" value={client.adresse} />
        <Detail label="Code postal" value={client.codePostal} />
        <Detail label="Ville" value={client.ville} />
        <Detail label="Pays" value={client.pays} />
      </dl>

      <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Fermer
        </button>
        <button
          type="button"
          onClick={onViewOrders}
          className="rounded-lg border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        >
          Voir les commandes du client
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        >
          Modifier
        </button>
      </div>
    </Modal>
  );
}

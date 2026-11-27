import { formatDate, formatPrice } from "../../../lib/format";
import { clientLabel } from "../utils/clientName";
import type { Commande } from "../types/Commande";

export function CommandeDetails({ commande }: { commande: Commande }) {
  const { client } = commande;
  const detailClass = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";
  const labelClass = "text-xs font-medium uppercase tracking-wide text-slate-500";
  const valueClass = "mt-1 text-sm font-medium text-slate-900";

  return (
    <div className="space-y-5">
      <section className={detailClass}>
        <h2 className="text-base font-semibold text-slate-900">
          Informations générales
        </h2>
        <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <dt className={labelClass}>Numéro</dt>
            <dd className={`${valueClass} font-mono`}>{commande.numero}</dd>
          </div>
          <div>
            <dt className={labelClass}>Date</dt>
            <dd className={valueClass}>
              {commande.dateCommande ? formatDate(commande.dateCommande) : "—"}
            </dd>
          </div>
          {commande.statut && (
            <div>
              <dt className={labelClass}>Statut</dt>
              <dd className="mt-1">
                <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                  {commande.statut}
                </span>
              </dd>
            </div>
          )}
        </dl>
      </section>

      <section className={detailClass}>
        <h2 className="text-base font-semibold text-slate-900">Client</h2>
        {client ? (
          <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <dt className={labelClass}>Nom</dt>
              <dd className={valueClass}>{clientLabel(client)}</dd>
            </div>
            {client.email && (
              <div>
                <dt className={labelClass}>Email</dt>
                <dd className={valueClass}>{client.email}</dd>
              </div>
            )}
            {client.telephone && (
              <div>
                <dt className={labelClass}>Téléphone</dt>
                <dd className={valueClass}>{client.telephone}</dd>
              </div>
            )}
          </dl>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            {commande.clientNomComplet || `Client #${commande.clientId}`}
          </p>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
          <h2 className="text-base font-semibold text-slate-900">
            Produits commandés
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {commande.lignes.length} article{commande.lignes.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">Produit</th>
                <th scope="col" className="whitespace-nowrap px-5 py-3 text-right">Qté</th>
                <th scope="col" className="whitespace-nowrap px-5 py-3 text-right">Prix unitaire</th>
                <th scope="col" className="whitespace-nowrap px-5 py-3 text-right">Sous-total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {commande.lignes.map((l, i) => (
                <tr key={`${l.produitId}-${i}`}>
                  <td className="px-5 py-4 font-medium text-slate-900">
                    {l.libelleProduit}
                    {l.referenceProduit && (
                      <div className="mt-1 font-mono text-xs font-normal text-slate-500">
                        {l.referenceProduit}
                      </div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums text-slate-700">
                    {l.quantite}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums text-slate-700">
                    {formatPrice(l.prixUnitaire)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right font-medium tabular-nums text-slate-900">
                    {formatPrice(l.sousTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
          <span className="text-sm font-semibold text-slate-700">Total</span>
          <strong className="text-lg font-bold tabular-nums text-slate-900">
            {formatPrice(commande.total)}
          </strong>
        </div>
      </section>
    </div>
  );
}

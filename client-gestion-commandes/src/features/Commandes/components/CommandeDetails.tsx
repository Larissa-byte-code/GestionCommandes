import { formatDate, formatPrice } from "../../../lib/format";
import { clientLabel } from "../utils/clientName"
import type { Commande } from "../types/Commande";

export function CommandeDetails({ commande }: { commande: Commande }) {
  const { client } = commande;
  return (
    <>
      <div className="card">
        <h2>Informations générales</h2>
        <dl className="dl">
          <dt>Numéro</dt>
          <dd className="mono">{commande.numero}</dd>
          <dt>Date</dt>
          <dd>
            {commande.dateCommande ? formatDate(commande.dateCommande) : "—"}
          </dd>
          {commande.statut && (
            <>
              <dt>Statut</dt>
              <dd>
                <span className="badge">{commande.statut}</span>
              </dd>
            </>
          )}
        </dl>
      </div>

      <div className="card">
        <h2>Client</h2>
        {client ? (
          <dl className="dl">
            <dt>Nom</dt>
            <dd>{clientLabel(client)}</dd>
            {client.email && (
              <>
                <dt>Email</dt>
                <dd>{client.email}</dd>
              </>
            )}
            {client.telephone && (
              <>
                <dt>Téléphone</dt>
                <dd>{client.telephone}</dd>
              </>
            )}
          </dl>
        ) : (
          <p className="muted">Client #{commande.clientId}</p>
        )}
      </div>

      <div className="card">
        <h2>Produits commandés</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Produit</th>
                <th className="num">Qté</th>
                <th className="num">Prix unitaire</th>
                <th className="num">Sous-total</th>
              </tr>
            </thead>
            <tbody>
              {commande.lignes.map((l, i) => (
                <tr key={`${l.produitId}-${i}`}>
                  <td>
                    {l.libelleProduit}
                    {l.referenceProduit && (
                      <div className="muted mono">{l.referenceProduit}</div>
                    )}
                  </td>
                  <td className="num">{l.quantite}</td>
                  <td className="num">{formatPrice(l.prixUnitaire)}</td>
                  <td className="num">{formatPrice(l.sousTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="total-bar">
          <span>Total</span>
          <strong>{formatPrice(commande.total)}</strong>
        </div>
      </div>
    </>
  );
}

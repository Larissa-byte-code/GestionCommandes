import { Link } from "react-router";
import { Button } from "../../../components/ui/Button";
import { formatDate, formatPrice } from "../../../lib/format";
import { clientLabel } from "../utils/clientName";
import type { CommandeSummary } from "../types/Commande";

interface Props {
  commandes: CommandeSummary[];
  onDelete: (commande: CommandeSummary) => void;
}

export function CommandeTable({ commandes, onDelete }: Props) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>NÂ°</th>
            <th>Client</th>
            <th className="hide-mobile">Date</th>
            <th className="num">Total</th>
            <th>Statut</th>
            <th>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {commandes.map((c) => (
            <tr key={c.id}>
              <td className="mono">
                <Link to={`/commandes/${c.id}`}>{c.numero}</Link>
              </td>
              <td>
                {c.client ? (
                  clientLabel(c.client)
                ) : (
                  <span className="muted">Client #{c.clientId}</span>
                )}
              </td>
              <td className="hide-mobile">
                {c.dateCommande ? formatDate(c.dateCommande) : "â€”"}
              </td>
              <td className="num">{formatPrice(c.total)}</td>
              <td>
                {c.statut ? (
                  <span className="badge">{c.statut}</span>
                ) : (
                  <span className="muted">â€”</span>
                )}
              </td>
              <td>
                <div className="actions">
                  <Link className="btn btn--sm" to={`/commandes/${c.id}`}>
                    Consulter
                  </Link>
                  <Button
                    small
                    variant="ghost"
                    onClick={() => onDelete(c)}
                    aria-label={`Supprimer la commande ${c.numero}`}
                  >
                    Supprimer
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

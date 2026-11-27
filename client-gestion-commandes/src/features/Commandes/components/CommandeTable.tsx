import { Link } from "react-router";
import { Button } from "../../../components/ui/Button";
import { formatDate, formatPrice } from "../../../lib/format";
import { clientLabel } from "../utils/clientName";
import type { CommandeSummary } from "../types/Commande";

interface Props {
  commandes: CommandeSummary[];
  onDelete: (commande: CommandeSummary) => void;
  clientId?: number;
}

export function CommandeTable({ commandes, onDelete, clientId }: Props) {
  const query = clientId ? `?clientId=${clientId}` : "";
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="whitespace-nowrap px-5 py-3">N°</th>
            <th scope="col" className="whitespace-nowrap px-5 py-3">Client</th>
            <th scope="col" className="hidden whitespace-nowrap px-5 py-3 md:table-cell">Date</th>
            <th scope="col" className="whitespace-nowrap px-5 py-3 text-right">Total</th>
            <th scope="col" className="whitespace-nowrap px-5 py-3">Statut</th>
            <th scope="col" className="px-5 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {commandes.map((c) => (
            <tr key={c.id} className="transition-colors hover:bg-slate-50">
              <td className="whitespace-nowrap px-5 py-4 font-mono text-sm font-semibold text-indigo-700">
                <Link
                  to={`/commandes/${c.id}${query}`}
                  className="rounded-sm hover:underline focus:outline-none focus:ring-2 focus:ring-indigo-300"
                >
                  {c.numero}
                </Link>
              </td>
              <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                {c.client ? (
                  clientLabel(c.client)
                ) : c.clientNomComplet ? (
                  c.clientNomComplet
                ) : (
                  <span className="text-slate-500">Client #{c.clientId}</span>
                )}
              </td>
              <td className="hidden whitespace-nowrap px-5 py-4 text-slate-600 md:table-cell">
                {c.dateCommande ? formatDate(c.dateCommande) : "—"}
              </td>
              <td className="whitespace-nowrap px-5 py-4 text-right font-medium tabular-nums text-slate-900">
                {formatPrice(c.total)}
              </td>
              <td className="whitespace-nowrap px-5 py-4">
                {c.statut ? (
                  <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                    {c.statut}
                  </span>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </td>
              <td className="whitespace-nowrap px-5 py-4">
                <div className="flex items-center justify-end gap-2">
                  <Link
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    to={`/commandes/${c.id}${query}`}
                  >
                    Consulter
                  </Link>
                  <Link
                    className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    to={`/commandes/${c.id}/modifier${query}`}
                  >
                    Modifier
                  </Link>
                  <Button
                    small
                    variant="ghost"
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200"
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

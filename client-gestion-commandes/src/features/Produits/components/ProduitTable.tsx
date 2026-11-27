import { Link } from "react-router";
import { Button } from "../../../components/ui/Button";
import { formatPrice } from "../../../lib/format";
import type { PriceSort } from "../hooks/useProduits";
import type { Produit } from "../types/Produit";
import { ProduitThumb } from "./ProduitThumb";

interface Props {
  produits: Produit[];
  priceSort: PriceSort;
  onTogglePriceSort: () => void;
  onDelete: (produit: Produit) => void;
}

const sortIcon: Record<PriceSort, string> = { none: "↕", asc: "↑", desc: "↓" };
const ariaSort: Record<PriceSort, "none" | "ascending" | "descending"> = {
  none: "none",
  asc: "ascending",
  desc: "descending",
};

export function ProduitTable({
  produits,
  priceSort,
  onTogglePriceSort,
  onDelete,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="px-5 py-3">Visuel</th>
            <th scope="col" className="whitespace-nowrap px-5 py-3">Référence</th>
            <th scope="col" className="px-5 py-3">Libellé</th>
            <th
              scope="col"
              className="whitespace-nowrap px-5 py-3 text-right"
              aria-sort={ariaSort[priceSort]}
            >
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded focus:outline-none focus:ring-2 focus:ring-indigo-300"
                onClick={onTogglePriceSort}
              >
                Prix <span aria-hidden="true">{sortIcon[priceSort]}</span>
              </button>
            </th>
            <th scope="col" className="px-5 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {produits.map((p) => (
            <tr key={p.id} className="transition-colors hover:bg-slate-50">
              <td className="px-5 py-3">
                <ProduitThumb src={p.visuelBase64} alt={p.libelle} />
              </td>
              <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-slate-600">
                {p.reference}
              </td>
              <td className="min-w-48 px-5 py-4 font-medium text-slate-900">
                <Link
                  to={`/produits/${p.id}`}
                  className="rounded-sm hover:text-indigo-700 hover:underline focus:outline-none focus:ring-2 focus:ring-indigo-300"
                >
                  {p.libelle}
                </Link>
              </td>
              <td className="whitespace-nowrap px-5 py-4 text-right font-medium tabular-nums text-slate-900">
                {formatPrice(p.prix)}
              </td>
              <td className="whitespace-nowrap px-5 py-4">
                <div className="flex items-center justify-end gap-2">
                  <Link
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    to={`/produits/${p.id}`}
                  >
                    Consulter
                  </Link>
                  <Link
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    to={`/produits/${p.id}/modifier`}
                  >
                    Modifier
                  </Link>
                  <Button
                    small
                    variant="ghost"
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200"
                    onClick={() => onDelete(p)}
                    aria-label={`Supprimer ${p.libelle}`}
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

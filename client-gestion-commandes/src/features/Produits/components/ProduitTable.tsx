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

const sortIcon: Record<PriceSort, string> = { none: "â†•", asc: "â†‘", desc: "â†“" };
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
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Visuel</th>
            <th>RÃ©fÃ©rence</th>
            <th>LibellÃ©</th>
            <th className="num" aria-sort={ariaSort[priceSort]}>
              <button
                type="button"
                className="th-sort"
                onClick={onTogglePriceSort}
              >
                Prix {sortIcon[priceSort]}
              </button>
            </th>
            <th>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {produits.map((p) => (
            <tr key={p.id}>
              <td>
                <ProduitThumb src={p.visuelBase64} alt={p.libelle} />
              </td>
              <td className="mono">{p.reference}</td>
              <td>
                <Link to={`/produits/${p.id}`}>{p.libelle}</Link>
              </td>
              <td className="num">{formatPrice(p.prix)}</td>
              <td>
                <div className="actions">
                  <Link className="btn btn--sm" to={`/produits/${p.id}`}>
                    Consulter
                  </Link>
                  <Link
                    className="btn btn--sm"
                    to={`/produits/${p.id}/modifier`}
                  >
                    Modifier
                  </Link>
                  <Button
                    small
                    variant="ghost"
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

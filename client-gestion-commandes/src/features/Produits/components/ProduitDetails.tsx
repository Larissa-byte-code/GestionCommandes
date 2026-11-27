import { formatPrice } from "../../../lib/format";
import type { Produit } from "../types/Produit";

export function ProduitDetails({ produit }: { produit: Produit }) {
  return (
    <div className="card">
      <div className="preview-box" style={{ alignItems: "flex-start" }}>
        {produit.visuelBase64 ? (
          <img
            className="detail-image"
            src={produit.visuelBase64}
            alt={produit.libelle}
          />
        ) : (
          <div className="preview thumb--empty">Aucun visuel</div>
        )}
        <dl className="dl" style={{ flex: 1, minWidth: 240 }}>
          <dt>Référence</dt>
          <dd className="mono">{produit.reference}</dd>
          <dt>Libellé</dt>
          <dd>{produit.libelle}</dd>
          <dt>Prix</dt>
          <dd>{formatPrice(produit.prix)}</dd>
          <dt>Description</dt>
          <dd>
            {produit.description ?? (
              <span className="muted">Aucune description</span>
            )}
          </dd>
        </dl>
      </div>
    </div>
  );
}

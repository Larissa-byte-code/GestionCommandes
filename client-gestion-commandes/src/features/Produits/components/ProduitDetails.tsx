import { formatPrice } from "../../../lib/format";
import type { Produit } from "../types/Produit";

export function ProduitDetails({ produit }: { produit: Produit }) {
  const valueClass = "mt-1 text-sm font-medium text-slate-900";
  const labelClass = "text-xs font-medium uppercase tracking-wide text-slate-500";

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_1.3fr]">
        <div className="flex min-h-64 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
          {produit.visuelBase64 ? (
            <img
              className="max-h-80 w-full rounded-lg object-contain"
              src={produit.visuelBase64}
              alt={produit.libelle}
            />
          ) : (
            <div className="flex h-48 w-full items-center justify-center rounded-lg bg-white text-sm text-slate-400">
              Aucun visuel
            </div>
          )}
        </div>

        <dl className="grid content-start grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <dt className={labelClass}>Référence</dt>
            <dd className={`${valueClass} font-mono`}>{produit.reference}</dd>
          </div>
          <div>
            <dt className={labelClass}>Prix</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums text-slate-900">
              {formatPrice(produit.prix)}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className={labelClass}>Libellé</dt>
            <dd className="mt-1 text-lg font-semibold text-slate-900">
              {produit.libelle}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className={labelClass}>Description</dt>
            <dd className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
              {produit.description || (
                <span className="italic text-slate-400">Aucune description</span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

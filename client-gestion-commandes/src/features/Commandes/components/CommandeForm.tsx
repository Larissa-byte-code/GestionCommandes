import { useMemo, useState, type FormEvent } from "react";
import { Button } from "../../../components/ui/Button";
import { formatPrice } from "../../../lib/format";
import type { Client } from "../../Clients/types/client";
import type { Produit } from "../../Produits/types/Produit";
import type { Commande } from "../types/Commande";
import type { CreateCommandeDTO } from "../types/CreateCommandeDTO";
import { clientLabel } from "../utils/clientName";

interface Props {
  clients: Client[];
  produits: Produit[];
  initial?: Commande;
  initialClientId?: number;
  submitting: boolean;
  error: string | null;
  onSubmit: (dto: CreateCommandeDTO) => void;
  onCancel: () => void;
}

interface LineDraft {
  key: number;
  produitId: string;
  quantite: string;
}
interface LineErrors {
  produit?: string;
  quantite?: string;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";
const round2 = (n: number) => Math.round(n * 100) / 100;
let nextKey = 1;
const newLine = (): LineDraft => ({
  key: nextKey++,
  produitId: "",
  quantite: "1",
});

export function CommandeForm({
  clients,
  produits,
  initial,
  initialClientId,
  submitting,
  error,
  onSubmit,
  onCancel,
}: Props) {
  const [clientId, setClientId] = useState(() =>
    String(initial?.clientId ?? initialClientId ?? ""),
  );
  const [lines, setLines] = useState<LineDraft[]>(() =>
    initial
      ? initial.lignes.map((line) => ({
          key: nextKey++,
          produitId: String(line.produitId),
          quantite: String(line.quantite),
        }))
      : [newLine()],
  );
  const [clientError, setClientError] = useState<string>();
  const [linesError, setLinesError] = useState<string>();
  const [lineErrors, setLineErrors] = useState<Record<number, LineErrors>>({});

  const produitsById = useMemo(
    () => new Map(produits.map((p) => [String(p.id), p])),
    [produits],
  );

  const parsed = lines.map((l) => {
    const produit = produitsById.get(l.produitId);
    const quantite = Number(l.quantite);
    const valid =
      produit !== undefined && Number.isInteger(quantite) && quantite >= 1;
    return {
      ...l,
      produit,
      quantite,
      subtotal: valid ? round2(produit.prix * quantite) : 0,
    };
  });
  const total = round2(parsed.reduce((sum, l) => sum + l.subtotal, 0));

  const updateLine = (key: number, patch: Partial<LineDraft>) =>
    setLines((prev) =>
      prev.map((l) => (l.key === key ? { ...l, ...patch } : l)),
    );
  const removeLine = (key: number) =>
    setLines((prev) => prev.filter((l) => l.key !== key));

  function validate(): CreateCommandeDTO | null {
    let ok = true;
    const errs: Record<number, LineErrors> = {};
    setClientError(undefined);
    setLinesError(undefined);

    if (!clientId) {
      setClientError("Sélectionnez un client.");
      ok = false;
    }
    if (lines.length === 0) {
      setLinesError("Ajoutez au moins un produit.");
      ok = false;
    }

    const seen = new Set<string>();
    for (const l of parsed) {
      const e: LineErrors = {};
      if (!l.produitId) e.produit = "Choisissez un produit.";
      else if (seen.has(l.produitId))
        e.produit = "Ce produit figure déjà dans la commande.";
      else seen.add(l.produitId);
      if (!Number.isInteger(l.quantite) || l.quantite < 1)
        e.quantite = "Quantité entière ≥ 1.";
      if (e.produit || e.quantite) {
        errs[l.key] = e;
        ok = false;
      }
    }
    setLineErrors(errs);
    if (!ok) return null;
    return {
      clientId: Number(clientId),
      lignes: parsed.map((l) => ({
        produitId: Number(l.produitId),
        quantite: l.quantite,
      })),
    };
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const dto = validate();
    if (dto) onSubmit(dto);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && (
        <div
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {error}
        </div>
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Client</h2>
          <p className="mt-1 text-sm text-slate-500">
            Choisissez le client associé à cette commande.
          </p>
        </div>
        <div>
          <label
            htmlFor="client"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Client <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <select
            id="client"
            className={`${INPUT_CLASS} ${clientError ? "border-red-500 focus:border-red-500 focus:ring-red-200" : ""}`}
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            aria-invalid={Boolean(clientError)}
            aria-describedby={clientError ? "client-error" : undefined}
          >
            <option value="">— Sélectionner un client —</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {clientLabel(c)}
                {c.email ? ` (${c.email})` : ""}
              </option>
            ))}
          </select>
          {clientError && (
            <p id="client-error" className="mt-1 text-sm text-red-600" role="alert">
              {clientError}
            </p>
          )}
        </div>
      </section>

      <section className="border-t border-slate-200 pt-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
                Produits commandés
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Ajoutez les produits et les quantités souhaitées.
            </p>
          </div>
        </div>

        {linesError && (
          <div
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {linesError}
          </div>
        )}

        <div className="mt-4 space-y-3">
          {parsed.map((l, index) => {
            const le = lineErrors[l.key] ?? {};
            return (
              <div
                className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-12"
                key={l.key}
              >
                <div className="lg:col-span-5">
                  <label
                    htmlFor={`product-${l.key}`}
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Produit
                  </label>
                  <select
                    id={`product-${l.key}`}
                    aria-label={`Produit ligne ${index + 1}`}
                    className={`${INPUT_CLASS} ${le.produit ? "border-red-500 focus:border-red-500 focus:ring-red-200" : ""}`}
                    value={l.produitId}
                    onChange={(e) =>
                      updateLine(l.key, { produitId: e.target.value })
                    }
                    aria-invalid={Boolean(le.produit)}
                    aria-describedby={le.produit ? `product-error-${l.key}` : undefined}
                  >
                    <option value="">— Sélectionner un produit —</option>
                    {produits.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.reference} · {p.libelle}
                      </option>
                    ))}
                  </select>
                  {le.produit && (
                    <p
                      id={`product-error-${l.key}`}
                      className="mt-1 text-sm text-red-600"
                      role="alert"
                    >
                      {le.produit}
                    </p>
                  )}
                </div>
                <div className="lg:col-span-2">
                  <label
                    htmlFor={`quantity-${l.key}`}
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Quantité
                  </label>
                  <input
                    id={`quantity-${l.key}`}
                    aria-label={`Quantité ligne ${index + 1}`}
                    className={`${INPUT_CLASS} ${le.quantite ? "border-red-500 focus:border-red-500 focus:ring-red-200" : ""}`}
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    value={l.quantite}
                    onChange={(e) =>
                      updateLine(l.key, { quantite: e.target.value })
                    }
                    aria-invalid={Boolean(le.quantite)}
                    aria-describedby={le.quantite ? `quantity-error-${l.key}` : undefined}
                  />
                  {le.quantite && (
                    <p
                      id={`quantity-error-${l.key}`}
                      className="mt-1 text-sm text-red-600"
                      role="alert"
                    >
                      {le.quantite}
                    </p>
                  )}
                </div>
                <div className="lg:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">
                    Prix unitaire
                  </span>
                  <span className="block rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-700">
                    {l.produit ? formatPrice(l.produit.prix) : "—"}
                  </span>
                </div>
                <div className="lg:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">
                    Sous-total
                  </span>
                  <span className="block rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold tabular-nums text-slate-900">
                    {l.produit ? formatPrice(l.subtotal) : "—"}
                  </span>
                </div>
                <div className="flex items-end justify-start lg:col-span-1 lg:justify-end">
                  <Button
                    variant="ghost"
                    small
                    className="rounded-lg px-2 py-2 text-sm font-medium text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200"
                    onClick={() => removeLine(l.key)}
                    aria-label={`Supprimer la ligne ${index + 1}`}
                  >
                    Retirer
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <Button
          className="mt-4 rounded-lg border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          onClick={() => setLines((prev) => [...prev, newLine()])}
        >
          + Ajouter un produit
        </Button>
        <p className="mt-3 text-xs leading-5 text-slate-500">
          Les prix affichés sont indicatifs : le serveur les vérifie et recalcule
          le total à l’enregistrement.
        </p>
        <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-900 px-4 py-4 text-white">
          <span className="text-sm font-medium text-slate-300">Total estimé</span>
          <strong className="text-xl font-bold tabular-nums">{formatPrice(total)}</strong>
        </div>
      </section>

      <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 pt-5 sm:flex-row">
        <Button
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-60"
          onClick={onCancel}
          disabled={submitting}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          variant="primary"
          className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={submitting}
        >
          {submitting
            ? "Enregistrement…"
            : initial
              ? "Enregistrer les modifications"
              : "Créer la commande"}
        </Button>
      </div>
    </form>
  );
}

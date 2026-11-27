import { useMemo, useState, type FormEvent } from "react";
import { Button } from "../../../components/ui/Button";
import { Field } from "../../../components/ui/Field";
import { formatPrice } from "../../../lib/format";
import {  type Client } from "../../Clients/types/client";
import type { Produit } from "../../Produits/types/Produit";
import type { CreateCommandeDTO } from "../types/CreateCommandeDTO";
import { clientLabel } from "../utils/clientName"

interface Props {
  clients: Client[];
  produits: Produit[];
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
  submitting,
  error,
  onSubmit,
  onCancel,
}: Props) {
  const [clientId, setClientId] = useState("");
  const [lines, setLines] = useState<LineDraft[]>(() => [newLine()]);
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
    <form onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="alert alert--error form-error" role="alert">
          {error}
        </div>
      )}

      <div className="card">
        <h2>Client</h2>
        <Field id="client" label="Client" required error={clientError}>
          <select
            id="client"
            className={`select${clientError ? " input--error" : ""}`}
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
          >
            <option value="">— Sélectionner un client —</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {clientLabel(c)}
                {c.email ? ` (${c.email})` : ""}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="card">
        <h2>Produits commandés</h2>
        {linesError && (
          <div
            className="alert alert--error"
            role="alert"
            style={{ marginBottom: ".75rem" }}
          >
            {linesError}
          </div>
        )}
        <div className="lines">
          {parsed.map((l, index) => {
            const le = lineErrors[l.key] ?? {};
            return (
              <div className="line" key={l.key}>
                <div className="line__cell line__cell--product">
                  <span className="line__label">Produit</span>
                  <select
                    aria-label={`Produit ligne ${index + 1}`}
                    className={`select${le.produit ? " input--error" : ""}`}
                    value={l.produitId}
                    onChange={(e) =>
                      updateLine(l.key, { produitId: e.target.value })
                    }
                  >
                    <option value="">— Sélectionner un produit —</option>
                    {produits.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.reference} · {p.libelle}
                      </option>
                    ))}
                  </select>
                  {le.produit && (
                    <span className="field-error" role="alert">
                      {le.produit}
                    </span>
                  )}
                </div>
                <div className="line__cell">
                  <span className="line__label">Quantité</span>
                  <input
                    aria-label={`Quantité ligne ${index + 1}`}
                    className={`input${le.quantite ? " input--error" : ""}`}
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    value={l.quantite}
                    onChange={(e) =>
                      updateLine(l.key, { quantite: e.target.value })
                    }
                  />
                  {le.quantite && (
                    <span className="field-error" role="alert">
                      {le.quantite}
                    </span>
                  )}
                </div>
                <div className="line__cell">
                  <span className="line__label">Prix unitaire</span>
                  <span className="line__value">
                    {l.produit ? formatPrice(l.produit.prix) : "—"}
                  </span>
                </div>
                <div className="line__cell">
                  <span className="line__label">Sous-total</span>
                  <span className="line__value">
                    <strong>{l.produit ? formatPrice(l.subtotal) : "—"}</strong>
                  </span>
                </div>
                <div className="line__cell line__remove">
                  <Button
                    variant="ghost"
                    small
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
        <div style={{ marginTop: ".75rem" }}>
          <Button onClick={() => setLines((prev) => [...prev, newLine()])}>
            + Ajouter un produit
          </Button>
        </div>
        <p className="muted" style={{ fontSize: ".82rem", marginBottom: 0 }}>
          Les prix affichés sont indicatifs : le serveur les vérifie et
          recalcule le total à l’enregistrement.
        </p>
        <div className="total-bar">
          <span>Total</span>
          <strong>{formatPrice(total)}</strong>
        </div>
      </div>

      <div className="form-actions">
        <Button onClick={onCancel} disabled={submitting}>
          Annuler
        </Button>
        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting ? "Enregistrement…" : "Créer la commande"}
        </Button>
      </div>
    </form>
  );
}

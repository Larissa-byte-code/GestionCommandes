import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "../../../components/ui/Button";
import { Field } from "../../../components/ui/Field";
import type { FieldErrors } from "../../../lib/errors";
import { fileToDataUrl, validateImageFile } from "../../../lib/image";
import type { Produit } from "../types/Produit";
import type { CreateProduitDTO } from "../types/ProduitDTO";

interface Props {
  initial?: Produit; // présent = mode modification
  submitting: boolean;
  error: string | null;
  serverFieldErrors: FieldErrors;
  onSubmit: (dto: CreateProduitDTO) => void;
  onCancel: () => void;
}

type FormErrors = Partial<
  Record<"reference" | "libelle" | "prix" | "visuel", string>
>;

export function ProduitForm({
  initial,
  submitting,
  error,
  serverFieldErrors,
  onSubmit,
  onCancel,
}: Props) {
  const [reference, setReference] = useState(initial?.reference ?? "");
  const [libelle, setLibelle] = useState(initial?.libelle ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [prix, setPrix] = useState(initial ? String(initial.prix) : "");
  // Conserver = ne rien toucher (la valeur existante est renvoyée),
  // remplacer = nouveau fichier, retirer = null.
  const [visuel, setVisuel] = useState<string | null>(
    initial?.visuelBase64 ?? null,
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const merged = { ...serverFieldErrors, ...errors };
  const isEdit = Boolean(initial);

  async function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) {
      setErrors((prev) => ({ ...prev, visuel: problem }));
    } else {
      try {
        setVisuel(await fileToDataUrl(file));
        setErrors((prev) => ({ ...prev, visuel: undefined }));
      } catch (err) {
        setErrors((prev) => ({
          ...prev,
          visuel: err instanceof Error ? err.message : "Erreur de lecture.",
        }));
      }
    }
    e.target.value = "";
  }

  function validate(): { dto: CreateProduitDTO | null; errors: FormErrors } {
    const next: FormErrors = {};
    if (!reference.trim()) next.reference = "La référence est obligatoire.";
    if (!libelle.trim()) next.libelle = "Le libellé est obligatoire.";
    const prixNumber = Number(prix.replace(",", "."));
    if (prix.trim() === "") next.prix = "Le prix est obligatoire.";
    else if (!Number.isFinite(prixNumber))
      next.prix = "Le prix doit être un nombre.";
    else if (prixNumber < 0) next.prix = "Le prix ne peut pas être négatif.";
    if (Object.keys(next).length > 0) return { dto: null, errors: next };
    return {
      errors: next,
      dto: {
        reference: reference.trim(),
        libelle: libelle.trim(),
        description: description.trim() === "" ? null : description.trim(),
        prix: prixNumber,
        visuelBase64: visuel,
      },
    };
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = validate();
    setErrors(result.errors);
    if (result.dto) onSubmit(result.dto);
  }

  const cls = (k: keyof FormErrors) =>
    `input${merged[k] ? " input--error" : ""}`;

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="alert alert--error form-error" role="alert">
          {error}
        </div>
      )}
      <div className="form-grid">
        <Field
          id="reference"
          label="Référence"
          required
          error={merged.reference}
        >
          <input
            id="reference"
            className={cls("reference")}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="PROD-001"
            maxLength={50}
            aria-invalid={Boolean(merged.reference)}
          />
        </Field>
        <Field id="prix" label="Prix (€)" required error={merged.prix}>
          <input
            id="prix"
            className={cls("prix")}
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={prix}
            onChange={(e) => setPrix(e.target.value)}
            aria-invalid={Boolean(merged.prix)}
          />
        </Field>
        <Field
          id="libelle"
          label="Libellé"
          required
          full
          error={merged.libelle}
        >
          <input
            id="libelle"
            className={cls("libelle")}
            value={libelle}
            onChange={(e) => setLibelle(e.target.value)}
            maxLength={200}
            aria-invalid={Boolean(merged.libelle)}
          />
        </Field>
        <Field
          id="description"
          label="Description"
          full
          error={(merged as FieldErrors).description}
        >
          <textarea
            id="description"
            className="textarea"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        <Field
          id="visuel"
          label="Visuel"
          full
          error={merged.visuel ?? (merged as FieldErrors).visuelBase64}
          hint="PNG, JPEG ou WebP, 2 Mo maximum."
        >
          <div className="preview-box">
            {visuel ? (
              <img className="preview" src={visuel} alt="Aperçu du visuel" />
            ) : (
              <div className="preview thumb--empty">Aucun visuel</div>
            )}
            <div className="actions" style={{ justifyContent: "flex-start" }}>
              <input
                ref={fileRef}
                id="visuel"
                type="file"
                accept="image/*"
                onChange={onFileChange}
                hidden
              />
              <Button onClick={() => fileRef.current?.click()}>
                {visuel
                  ? isEdit
                    ? "Remplacer l’image"
                    : "Changer l’image"
                  : "Choisir une image"}
              </Button>
              {visuel && (
                <Button variant="ghost" onClick={() => setVisuel(null)}>
                  Retirer
                </Button>
              )}
            </div>
          </div>
        </Field>
      </div>
      <div className="form-actions">
        <Button onClick={onCancel} disabled={submitting}>
          Annuler
        </Button>
        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting
            ? "Enregistrement…"
            : isEdit
              ? "Enregistrer les modifications"
              : "Créer le produit"}
        </Button>
      </div>
    </form>
  );
}

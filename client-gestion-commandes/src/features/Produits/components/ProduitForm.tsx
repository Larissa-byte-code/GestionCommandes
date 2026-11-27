import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { Button } from "../../../components/ui/Button";
import type { FieldErrors } from "../../../lib/errors";
import { fileToDataUrl, validateImageFile } from "../../../lib/image";
import type { Produit } from "../types/Produit";
import type { CreateProduitDTO } from "../types/ProduitDTO";

interface Props {
  initial?: Produit;
  submitting: boolean;
  error: string | null;
  serverFieldErrors: FieldErrors;
  onSubmit: (dto: CreateProduitDTO) => void;
  onCancel: () => void;
}

type FormErrors = Partial<
  Record<"reference" | "libelle" | "prix" | "visuel", string>
>;

const INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-slate-100";

function FormField({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
        {required && (
          <span className="ml-1 text-red-600" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && (
        <p className="mt-1 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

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

  const inputClass = (field: keyof FormErrors) =>
    `${INPUT_CLASS} ${merged[field] ? "border-red-500 focus:border-red-500 focus:ring-red-200" : ""}`;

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

      <fieldset
        disabled={submitting}
        className="grid grid-cols-1 gap-5 sm:grid-cols-2"
      >
        <FormField
          id="reference"
          label="Référence"
          required
          error={merged.reference}
        >
          <input
            id="reference"
            className={inputClass("reference")}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="PROD-001"
            maxLength={50}
            aria-invalid={Boolean(merged.reference)}
          />
        </FormField>
        <FormField id="prix" label="Prix (€)" required error={merged.prix}>
          <input
            id="prix"
            className={inputClass("prix")}
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={prix}
            onChange={(e) => setPrix(e.target.value)}
            aria-invalid={Boolean(merged.prix)}
          />
        </FormField>
        <div className="sm:col-span-2">
          <FormField
            id="libelle"
            label="Libellé"
            required
            error={merged.libelle}
          >
            <input
              id="libelle"
              className={inputClass("libelle")}
              value={libelle}
              onChange={(e) => setLibelle(e.target.value)}
              maxLength={200}
              aria-invalid={Boolean(merged.libelle)}
            />
          </FormField>
        </div>
        <div className="sm:col-span-2">
          <FormField
            id="description"
            label="Description"
            error={(merged as FieldErrors).description}
          >
            <textarea
              id="description"
              className={`${INPUT_CLASS} min-h-24 resize-y`}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </FormField>
        </div>
        <div className="sm:col-span-2">
          <FormField
            id="visuel"
            label="Visuel"
            error={merged.visuel ?? (merged as FieldErrors).visuelBase64}
            hint="PNG, JPEG ou WebP, 2 Mo maximum."
          >
            <div className="mt-2 flex flex-col gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:flex-row sm:items-center">
              {visuel ? (
                <img
                  className="h-32 w-32 rounded-lg border border-slate-200 bg-white object-contain p-2"
                  src={visuel}
                  alt="Aperçu du visuel"
                />
              ) : (
                <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-sm text-slate-400">
                  Aucun visuel
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileRef}
                  id="visuel"
                  type="file"
                  accept="image/*"
                  onChange={onFileChange}
                  hidden
                />
                <Button
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  onClick={() => fileRef.current?.click()}
                >
                  {visuel
                    ? isEdit
                      ? "Remplacer l’image"
                      : "Changer l’image"
                    : "Choisir une image"}
                </Button>
                {visuel && (
                  <Button
                    variant="ghost"
                    className="rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200"
                    onClick={() => setVisuel(null)}
                  >
                    Retirer
                  </Button>
                )}
              </div>
            </div>
          </FormField>
        </div>
      </fieldset>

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
            : isEdit
              ? "Enregistrer les modifications"
              : "Créer le produit"}
        </Button>
      </div>
    </form>
  );
}

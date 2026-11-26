import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent, HTMLInputTypeAttribute } from "react";
import type { Civilite, Client, CreateClientDTO } from "../types/client";

interface ClientFormProps {
  /** Si fourni : mode modification (formulaire pré-rempli). */
  initialClient?: Client;
  submitLabel: string;
  isLoading: boolean;
  onSubmit: (client: CreateClientDTO) => Promise<boolean>;
  onCancel: () => void;
}

type FormState = Omit<CreateClientDTO, "photoBase64">;
type TextFieldName = Exclude<keyof FormState, "civilite">;

interface TextFieldConfig {
  name: TextFieldName;
  label: string;
  type: HTMLInputTypeAttribute;
  autoComplete?: string;
  fullWidth?: boolean;
}

const INITIAL_STATE: FormState = {
  civilite: "M.",
  nom: "",
  prenom: "",
  adresse: "",
  codePostal: "",
  ville: "",
  pays: "",
  telephone: "",
  email: "",
};

const TEXT_FIELDS: TextFieldConfig[] = [
  { name: "nom", label: "Nom", type: "text", autoComplete: "family-name" },
  { name: "prenom", label: "Prénom", type: "text", autoComplete: "given-name" },
  {
    name: "adresse",
    label: "Adresse",
    type: "text",
    autoComplete: "street-address",
    fullWidth: true,
  },
  {
    name: "codePostal",
    label: "Code postal",
    type: "text",
    autoComplete: "postal-code",
  },
  {
    name: "ville",
    label: "Ville",
    type: "text",
    autoComplete: "address-level2",
  },
  { name: "pays", label: "Pays", type: "text", autoComplete: "country-name" },
  { name: "telephone", label: "Téléphone", type: "tel", autoComplete: "tel" },
  {
    name: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
    fullWidth: true,
  },
];

const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2 Mo

const INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm " +
  "placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 " +
  "disabled:cursor-not-allowed disabled:bg-slate-100";

function toFormState(client: Client): FormState {
  return {
    civilite: client.civilite,
    nom: client.nom,
    prenom: client.prenom,
    adresse: client.adresse,
    codePostal: client.codePostal,
    ville: client.ville,
    pays: client.pays,
    telephone: client.telephone,
    email: client.email,
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Lecture du fichier invalide."));
    reader.onerror = () =>
      reject(reader.error ?? new Error("Lecture du fichier impossible."));
    reader.readAsDataURL(file);
  });
}

function toImageSrc(photo: string): string {
  return photo.startsWith("data:") ? photo : `data:image/jpeg;base64,${photo}`;
}

export function ClientForm({
  initialClient,
  submitLabel,
  isLoading,
  onSubmit,
  onCancel,
}: ClientFormProps) {
  const [values, setValues] = useState<FormState>(() =>
    initialClient ? toFormState(initialClient) : INITIAL_STATE,
  );
  const [photoBase64, setPhotoBase64] = useState<string | null>(
    initialClient?.photoBase64 ?? null,
  );
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleCiviliteChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === "M." || value === "Mme") {
      const civilite: Civilite = value;
      setField("civilite", civilite);
    }
  };

  const clearFileInput = () => {
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePhoto = () => {
    setPhotoBase64(null);
    setPhotoError(null);
    clearFileInput();
  };

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPhotoError(null);
    if (!file) return; // sélection annulée : on conserve la photo actuelle

    if (!file.type.startsWith("image/")) {
      setPhotoError("Le fichier sélectionné n'est pas une image.");
      clearFileInput();
      return;
    }
    if (file.size > MAX_PHOTO_SIZE) {
      setPhotoError("L'image dépasse 2 Mo.");
      clearFileInput();
      return;
    }

    try {
      setPhotoBase64(await readFileAsDataUrl(file));
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : "Lecture de l'image impossible.",
      );
      clearFileInput();
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    await onSubmit({
      civilite: values.civilite,
      nom: values.nom.trim(),
      prenom: values.prenom.trim(),
      adresse: values.adresse.trim(),
      codePostal: values.codePostal.trim(),
      ville: values.ville.trim(),
      pays: values.pays.trim(),
      telephone: values.telephone.trim(),
      email: values.email.trim(),
      photoBase64,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <fieldset
        disabled={isLoading}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <div>
          <label
            htmlFor="civilite"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Civilité
          </label>
          <select
            id="civilite"
            name="civilite"
            value={values.civilite}
            onChange={handleCiviliteChange}
            className={INPUT_CLASS}
          >
            <option value="M.">M.</option>
            <option value="Mme">Mme</option>
          </select>
        </div>
        <div className="hidden sm:block" />

        {TEXT_FIELDS.map(({ name, label, type, autoComplete, fullWidth }) => (
          <div key={name} className={fullWidth ? "sm:col-span-2" : undefined}>
            <label
              htmlFor={name}
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              {label}
            </label>
            <input
              id={name}
              name={name}
              type={type}
              autoComplete={autoComplete}
              required
              value={values[name]}
              onChange={(e) => setField(name, e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        ))}

        <div className="sm:col-span-2">
          <label
            htmlFor="photo"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Photo{" "}
            <span className="font-normal text-slate-400">(optionnelle)</span>
          </label>
          <div className="flex items-center gap-4">
            {photoBase64 && (
              <div className="flex shrink-0 flex-col items-center gap-1">
                <img
                  src={toImageSrc(photoBase64)}
                  alt="Aperçu"
                  className="h-14 w-14 rounded-full object-cover ring-2 ring-indigo-100"
                />
                <button
                  type="button"
                  onClick={removePhoto}
                  className="text-xs text-red-600 hover:underline"
                >
                  Retirer
                </button>
              </div>
            )}
            <input
              ref={fileInputRef}
              id="photo"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
            />
          </div>
          {photoError && (
            <p className="mt-1 text-sm text-red-600">{photoError}</p>
          )}
        </div>
      </fieldset>

      <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Enregistrement…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

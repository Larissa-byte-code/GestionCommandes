import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent, HTMLInputTypeAttribute } from "react";
import type { Civilite, CreateClientDTO } from "../types/client";

interface ClientFormProps {
  onSubmit: (client: CreateClientDTO) => Promise<boolean>;
  isLoading: boolean;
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

export function ClientForm({ onSubmit, isLoading }: ClientFormProps) {
  const [values, setValues] = useState<FormState>(INITIAL_STATE);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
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

  const resetPhoto = () => {
    setPhotoBase64(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPhotoError(null);

    if (!file) {
      setPhotoBase64(null);
      return;
    }
    if (!file.type.startsWith("image/")) {
      setPhotoError("Le fichier sélectionné n'est pas une image.");
      resetPhoto();
      return;
    }
    if (file.size > MAX_PHOTO_SIZE) {
      setPhotoError("L'image dépasse 2 Mo.");
      resetPhoto();
      return;
    }

    try {
      setPhotoBase64(await readFileAsDataUrl(file));
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : "Lecture de l'image impossible.",
      );
      resetPhoto();
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const dto: CreateClientDTO = {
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
    };

    const success = await onSubmit(dto);
    if (success) {
      setValues(INITIAL_STATE);
      setPhotoError(null);
      resetPhoto();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-slate-900">Nouveau client</h2>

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
              <img
                src={photoBase64}
                alt="Aperçu"
                className="h-14 w-14 rounded-full object-cover ring-2 ring-indigo-100"
              />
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

      <button
        type="submit"
        disabled={isLoading}
        className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isLoading ? "Enregistrement…" : "Enregistrer le client"}
      </button>
    </form>
  );
}

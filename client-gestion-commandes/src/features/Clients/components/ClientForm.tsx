import { useState } from "react";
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

type FormErrors = Partial<Record<keyof FormState, string>>;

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

const INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm " +
  "placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 " +
  "disabled:cursor-not-allowed disabled:bg-slate-100";

const ERROR_INPUT_CLASS =
  "w-full rounded-lg border border-red-500 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm " +
  "focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 " +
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

function validateField(
  name: keyof FormState,
  value: string,
): string | undefined {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return "Ce champ est obligatoire.";
  }

  switch (name) {
    case "nom":
    case "prenom":
      if (trimmedValue.length < 2) {
        return "Ce champ doit contenir au moins 2 caractères.";
      }
      if (trimmedValue.length > 100) {
        return "Ce champ ne peut pas dépasser 100 caractères.";
      }
      break;

    case "adresse":
      if (trimmedValue.length < 5) {
        return "L'adresse doit contenir au moins 5 caractères.";
      }
      break;

    case "codePostal":
      if (!/^[a-zA-Z0-9\s-]{2,12}$/.test(trimmedValue)) {
        return "Code postal invalide.";
      }
      break;

    case "ville":
    case "pays":
      if (trimmedValue.length < 2) {
        return "Ce champ doit contenir au moins 2 caractères.";
      }
      break;

    case "telephone": {
      // Autorise les formats : +261, +33, espaces, tirets, parenthèses.
      if (!/^[+\d\s().-]+$/.test(trimmedValue)) {
        return "Le numéro contient des caractères invalides.";
      }

      const digits = trimmedValue.replace(/\D/g, "");

      if (digits.length < 7 || digits.length > 15) {
        return "Le numéro doit contenir entre 7 et 15 chiffres.";
      }

      if (trimmedValue.startsWith("+") && digits.length < 8) {
        return "Numéro international invalide.";
      }
      break;
    }

    case "email": {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

      if (!emailRegex.test(trimmedValue)) {
        return "Veuillez saisir une adresse email valide.";
      }

      if (trimmedValue.length > 254) {
        return "L'adresse email est trop longue.";
      }
      break;
    }
  }

  return undefined;
}

function validateForm(values: FormState): FormErrors {
  const errors: FormErrors = {};

  for (const field of TEXT_FIELDS) {
    const error = validateField(field.name, values[field.name]);

    if (error) {
      errors[field.name] = error;
    }
  }

  return errors;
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

  const [errors, setErrors] = useState<FormErrors>({});

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));

    // Revalider le champ à chaque modification.
    const error = validateField(key, String(value));

    setErrors((prev) => ({
      ...prev,
      [key]: error,
    }));
  };

  const handleCiviliteChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;

    if (value === "M." || value === "Mme") {
      const civilite: Civilite = value;
      setField("civilite", civilite);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validateForm(values);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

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
              className={errors[name] ? ERROR_INPUT_CLASS : INPUT_CLASS}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? `${name}-error` : undefined}
            />

            {errors[name] && (
              <p
                id={`${name}-error`}
                className="mt-1 text-sm text-red-600"
                role="alert"
              >
                {errors[name]}
              </p>
            )}
          </div>
        ))}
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

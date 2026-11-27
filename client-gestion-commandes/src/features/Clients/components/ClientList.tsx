import type {
  Civilite,
  Client,
  ClientFilters,
  SortableField,
} from "../types/client";

interface ClientListProps {
  clients: Client[];
  isLoading: boolean;
  filters: ClientFilters;
  sortBy: SortableField | null;
  desc: boolean;
  hasActiveFilters: boolean;
  onFilterChange: <K extends keyof ClientFilters>(
    key: K,
    value: ClientFilters[K],
  ) => void;
  onSortToggle: (field: SortableField) => void;
  onResetFilters: () => void;
  onView: (client: Client) => void;
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
}

const COLUMN_COUNT = 8;

const FILTER_INPUT_CLASS =
  "w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-normal normal-case " +
  "tracking-normal text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 " +
  "focus:outline-none focus:ring-1 focus:ring-indigo-200";

function parseCiviliteFilter(value: string): Civilite | "" {
  return value === "M." || value === "Mme" ? value : "";
}

/* ------------------------------ Sous-composants ------------------------------ */

interface SortableThProps {
  label: string;
  field: SortableField;
  sortBy: SortableField | null;
  desc: boolean;
  onToggle: (field: SortableField) => void;
}

function SortableTh({ label, field, sortBy, desc, onToggle }: SortableThProps) {
  const active = sortBy === field;
  const ariaSort = active ? (desc ? "descending" : "ascending") : "none";

  return (
    <th scope="col" aria-sort={ariaSort} className="px-3 pt-3 pb-1 text-left">
      <button
        type="button"
        onClick={() => onToggle(field)}
        className="inline-flex items-center gap-1 font-semibold uppercase tracking-wide hover:text-indigo-600"
      >
        {label}
        <span
          aria-hidden="true"
          className={active ? "text-indigo-600" : "text-slate-300"}
        >
          {active ? (desc ? "↓" : "↑") : "↕"}
        </span>
      </button>
    </th>
  );
}

function StaticTh({ label }: { label: string }) {
  return (
    <th
      scope="col"
      className="px-3 pt-3 pb-1 text-left font-semibold uppercase tracking-wide"
    >
      {label}
    </th>
  );
}

function Avatar({ client }: { client: Client }) {
  if (client.photoBase64) {
    const src = client.photoBase64.startsWith("data:")
      ? client.photoBase64
      : `data:image/jpeg;base64,${client.photoBase64}`;
    return (
      <img
        src={src}
        alt=""
        className="h-9 w-9 rounded-full object-cover ring-1 ring-slate-200"
      />
    );
  }

  const initials =
    `${client.prenom.charAt(0)}${client.nom.charAt(0)}`.toUpperCase();
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-600">
      {initials}
    </div>
  );
}

/* --------------------------------- Composant --------------------------------- */

export function ClientList({
  clients,
  isLoading,
  filters,
  sortBy,
  desc,
  hasActiveFilters,
  onFilterChange,
  onSortToggle,
  onResetFilters,
  onView,
  onEdit,
  onDelete,
}: ClientListProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-xs text-slate-600">
          <tr>
            <StaticTh label="" />
            <SortableTh
              label="Civilité"
              field="civilite"
              sortBy={sortBy}
              desc={desc}
              onToggle={onSortToggle}
            />
            <SortableTh
              label="Nom"
              field="nom"
              sortBy={sortBy}
              desc={desc}
              onToggle={onSortToggle}
            />
            <SortableTh
              label="Prénom"
              field="prenom"
              sortBy={sortBy}
              desc={desc}
              onToggle={onSortToggle}
            />
            <SortableTh
              label="Email"
              field="email"
              sortBy={sortBy}
              desc={desc}
              onToggle={onSortToggle}
            />
            <StaticTh label="Téléphone" />
            <StaticTh label="Ville" />
            <StaticTh label="Actions" />
          </tr>

          {/* Ligne de filtres (entonnoirs) */}
          <tr>
            <td className="px-3 pb-3" />
            <td className="px-3 pb-3">
              <select
                aria-label="Filtrer par civilité"
                value={filters.civilite}
                onChange={(e) =>
                  onFilterChange(
                    "civilite",
                    parseCiviliteFilter(e.target.value),
                  )
                }
                className={FILTER_INPUT_CLASS}
              >
                <option value="">Tous</option>
                <option value="M.">M.</option>
                <option value="Mme">Mme</option>
              </select>
            </td>
            <td className="px-3 pb-3">
              <input
                type="search"
                aria-label="Filtrer par nom"
                placeholder="Filtrer…"
                value={filters.nom}
                onChange={(e) => onFilterChange("nom", e.target.value)}
                className={FILTER_INPUT_CLASS}
              />
            </td>
            <td className="px-3 pb-3">
              <input
                type="search"
                aria-label="Filtrer par prénom"
                placeholder="Filtrer…"
                value={filters.prenom}
                onChange={(e) => onFilterChange("prenom", e.target.value)}
                className={FILTER_INPUT_CLASS}
              />
            </td>
            <td className="px-3 pb-3">
              <input
                type="search"
                aria-label="Filtrer par email"
                placeholder="Filtrer…"
                value={filters.email}
                onChange={(e) => onFilterChange("email", e.target.value)}
                className={FILTER_INPUT_CLASS}
              />
            </td>
            <td className="px-3 pb-3" />
            <td className="px-3 pb-3" />
            <td className="px-3 pb-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="text-xs font-medium normal-case tracking-normal text-indigo-600 hover:underline"
                >
                  Effacer les filtres
                </button>
              )}
            </td>
          </tr>
        </thead>

        <tbody
          className={`divide-y divide-slate-100 bg-white transition-opacity ${isLoading ? "opacity-50" : ""}`}
          aria-busy={isLoading}
        >
          {clients.length === 0 ? (
            <tr>
              <td
                colSpan={COLUMN_COUNT}
                className="px-4 py-12 text-center text-slate-500"
              >
                {isLoading
                  ? "Chargement…"
                  : hasActiveFilters
                    ? "Aucun client ne correspond à ces filtres."
                    : "Aucun client enregistré pour le moment."}
              </td>
            </tr>
          ) : (
            clients.map((client, index) => {
              const hasId = client.id !== undefined;
              return (
                <tr
                  key={client.id ?? `${client.email}-${index}`}
                  className="hover:bg-slate-50"
                >
                  <td className="px-3 py-2">
                    <Avatar client={client} />
                  </td>
                  <td className="px-3 py-2 text-slate-700">
                    {client.civilite}
                  </td>
                  <td className="px-3 py-2 font-medium text-slate-900">
                    {client.nom}
                  </td>
                  <td className="px-3 py-2 text-slate-700">{client.prenom}</td>
                  <td className="px-3 py-2">
                    <a
                      href={`mailto:${client.email}`}
                      className="text-slate-700 hover:text-indigo-600"
                    >
                      {client.email}
                    </a>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                    {client.telephone}
                  </td>
                  <td className="px-3 py-2 text-slate-700">{client.ville}</td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={!hasId}
                        onClick={() => onView(client)}
                        className="font-medium text-slate-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Voir
                      </button>
                      <button
                        type="button"
                        disabled={!hasId}
                        onClick={() => onEdit(client)}
                        className="font-medium text-indigo-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        disabled={!hasId}
                        onClick={() => onDelete(client)}
                        className="font-medium text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

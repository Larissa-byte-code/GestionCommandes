export const clientPaths = {
  list: "/clients",
  create: "/clients/new",
  edit: (id: number | string): string => `/clients/${encodeURIComponent(String(id))}/edit`,
} as const;
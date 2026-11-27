const money = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});
const dateTime = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
});

export const formatPrice = (value: number): string => money.format(value);
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : dateTime.format(d);
}

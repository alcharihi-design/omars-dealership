export function formatMoneyFromCents(cents: number | null | undefined) {
  const v = typeof cents === "number" ? cents : 0;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(v / 100);
}
export function toCentsFromInput(value: string) {
  const n = Number(String(value).replace(/[^0-9.]/g, ""));
  if (!isFinite(n)) return 0;
  return Math.round(n * 100);
}

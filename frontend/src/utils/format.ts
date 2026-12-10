// NGN formatter — spec §8: naira sign + thousands separators; muted 0 when nothing due.
const ngnFmt = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0
});

export function formatNaira(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "" || value === "0" || value === "0.00") {
    return "₦0";
  }
  const n = typeof value === "string" ? Number(value) : value;
  return Number.isFinite(n) ? ngnFmt.format(n).replace("NGN", "₦").replace(/\s/g, "") : "₦0";
}

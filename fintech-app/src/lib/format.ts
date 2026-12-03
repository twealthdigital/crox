export function money(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function txAmount(n: number) {
  const s = Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 2 }).replace(/,/g, " ");
  return `${n < 0 ? "−" : ""}${s} $`;
}

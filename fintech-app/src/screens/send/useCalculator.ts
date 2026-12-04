export function formatNumber(n: number) {
  // Small amounts (a fraction of a coin, an exchange rate for one dollar) keep their significant digits.
  if (n !== 0 && Math.abs(n) < 1) return n.toLocaleString("en-US", { maximumSignificantDigits: 4 });
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

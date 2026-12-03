import { coins } from "./coins";

/** A currency code: a fiat code like "USD" or a coin symbol like "BTC". */
export type Cur = string;

export type CurInfo = {
  code: Cur;
  name: string;
  symbol: string;
  /** How much of this currency one USD buys. */
  perUsd: number;
  color: string;
  glyph: string;
  kind: "fiat" | "coin";
  decimals: number;
};

const fiat: CurInfo[] = [
  { code: "USD", name: "US Dollar", symbol: "$", perUsd: 1, color: "#17a82a", glyph: "$", kind: "fiat", decimals: 2 },
  { code: "EUR", name: "Euro", symbol: "€", perUsd: 0.92, color: "#2f6bff", glyph: "€", kind: "fiat", decimals: 2 },
  { code: "GBP", name: "British Pound", symbol: "£", perUsd: 0.79, color: "#c8102e", glyph: "£", kind: "fiat", decimals: 2 },
  { code: "NGN", name: "Nigerian Naira", symbol: "₦", perUsd: 1550, color: "#0b8a4d", glyph: "₦", kind: "fiat", decimals: 2 },
];

const crypto: CurInfo[] = coins.map((c) => ({
  code: c.symbol,
  name: c.name,
  symbol: `${c.symbol} `,
  perUsd: 1 / c.price,
  color: c.color,
  glyph: c.glyph,
  kind: "coin",
  decimals: c.decimals,
}));

export const currencies: CurInfo[] = [...fiat, ...crypto];

export const currencyInfo = (code: Cur): CurInfo => currencies.find((c) => c.code === code) ?? fiat[0];

/** Indicative rates: how much of each currency one USD buys. */
export const perUsd: Record<Cur, number> = Object.fromEntries(currencies.map((c) => [c.code, c.perUsd]));

export const symbol: Record<Cur, string> = Object.fromEntries(currencies.map((c) => [c.code, c.symbol]));

export const convert = (amount: number, from: Cur, to: Cur) => (amount / perUsd[from]) * perUsd[to];

export const rate = (from: Cur, to: Cur) => perUsd[to] / perUsd[from];

/** Round an amount to the number of decimals that currency is quoted in. */
export const roundTo = (n: number, code: Cur) => {
  const f = 10 ** currencyInfo(code).decimals;
  return Math.round(n * f) / f;
};

/** What each wallet starts with, besides the USD balance. */
export const seedWallets: Record<Cur, number> = {
  EUR: 320.5,
  GBP: 150,
  NGN: 250000,
  ...Object.fromEntries(coins.map((c) => [c.symbol, c.holdings])),
};

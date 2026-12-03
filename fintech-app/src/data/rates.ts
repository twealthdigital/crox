export type Foreign = "EUR" | "GBP" | "NGN";
export type Cur = "USD" | Foreign;

export const foreignList: Foreign[] = ["EUR", "GBP", "NGN"];

/** Indicative rates: how much of each currency one USD buys. */
export const perUsd: Record<Cur, number> = { USD: 1, EUR: 0.92, GBP: 0.79, NGN: 1550 };

export const symbol: Record<Cur, string> = { USD: "$", EUR: "€", GBP: "£", NGN: "₦" };

export const convert = (amount: number, from: Cur, to: Cur) => (amount / perUsd[from]) * perUsd[to];

export const rate = (from: Cur, to: Cur) => perUsd[to] / perUsd[from];

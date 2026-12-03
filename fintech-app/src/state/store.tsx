import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { seedBalance, seedSpending, seedTransactions, type Transaction } from "@/data/transactions";
import { newCardPalette, seedCards, type BankCard } from "@/data/cards";
import { seedRecipients, type Recipient } from "@/data/people";
import { perUsd, roundTo, seedWallets, type Cur } from "@/data/rates";

export type Mode = "send" | "request";

type Store = {
  balance: number;
  spending: number;
  transactions: Transaction[];
  cards: BankCard[];
  recipients: Recipient[];
  /** Everything held besides the USD balance: other currencies and coins, by code. */
  wallets: Record<Cur, number>;
  unread: number;
  clearUnread: () => void;
  addRecipient: (name: string, handle: string) => Recipient;
  completeTransfer: (mode: Mode, amount: number, to: Recipient) => void;
  completeSwap: (from: Cur, to: Cur, give: number, get: number) => void;
  updateCard: (id: string, patch: Partial<BankCard>) => void;
  orderCard: () => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState(seedBalance);
  const [spending, setSpending] = useState(seedSpending);
  const [transactions, setTransactions] = useState(seedTransactions);
  const [cards, setCards] = useState(seedCards);
  const [recipients, setRecipients] = useState(seedRecipients);
  const [wallets, setWallets] = useState<Record<Cur, number>>(seedWallets);
  const [unread, setUnread] = useState(0);

  const addRecipient = useCallback((name: string, handle: string) => {
    const clean = handle.trim().replace(/^@?/, "@");
    const r: Recipient = {
      id: `r${Date.now()}`,
      name: name.trim(),
      handle: clean.length > 1 ? clean : `@${name.trim().toLowerCase().replace(/\s+/g, "")}`,
    };
    setRecipients((list) => [...list, r]);
    return r;
  }, []);

  const completeTransfer = useCallback((mode: Mode, amount: number, to: Recipient) => {
    const id = `tx${Date.now()}`;
    if (mode === "send") {
      setBalance((b) => Math.round((b - amount) * 100) / 100);
      setSpending((s) => s + amount);
      setTransactions((t) => [
        { id, name: to.name, amount: -amount, kind: "person", avatar: to.avatar },
        ...t,
      ]);
    } else {
      setTransactions((t) => [
        { id, name: `${to.name} (request)`, amount, kind: "person", avatar: to.avatar, pending: true },
        ...t,
      ]);
    }
    setUnread((n) => n + 1);
  }, []);

  /** The transaction log is in dollars: USD on one side shows as is, otherwise the value given up. */
  const completeSwap = useCallback((from: Cur, to: Cur, give: number, get: number) => {
    if (from === "USD") setBalance((b) => roundTo(b - give, "USD"));
    else setWallets((w) => ({ ...w, [from]: roundTo((w[from] ?? 0) - give, from) }));
    if (to === "USD") setBalance((b) => roundTo(b + get, "USD"));
    else setWallets((w) => ({ ...w, [to]: roundTo((w[to] ?? 0) + get, to) }));
    const usd = from === "USD" ? -give : to === "USD" ? get : -roundTo(give / perUsd[from], "USD");
    setTransactions((t) => [
      {
        id: `tx${Date.now()}`,
        name: from === "USD" ? `Swapped to ${to}` : to === "USD" ? `Swapped from ${from}` : `Swapped ${from} to ${to}`,
        amount: usd,
        kind: "swap",
      },
      ...t,
    ]);
    setUnread((n) => n + 1);
  }, []);

  const updateCard = useCallback((id: string, patch: Partial<BankCard>) => {
    setCards((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const orderCard = useCallback(() => {
    setCards((list) => {
      if (list.length >= 6) return list;
      const p = newCardPalette[(list.length - 3) % newCardPalette.length];
      const digits = () => String(Math.floor(1000 + Math.random() * 9000));
      const last4 = digits();
      return [
        ...list,
        {
          id: `c${Date.now()}`,
          last4,
          number: `${digits()} ${digits()} ${digits()} ${last4}`,
          bg: p.bg,
          glow: p.glow,
          frozen: false,
          revealed: false,
          online: true,
          contactless: true,
        },
      ];
    });
  }, []);

  const value = useMemo(
    () => ({
      balance,
      spending,
      transactions,
      cards,
      recipients,
      wallets,
      unread,
      clearUnread: () => setUnread(0),
      addRecipient,
      completeTransfer,
      completeSwap,
      updateCard,
      orderCard,
    }),
    [balance, spending, transactions, cards, recipients, wallets, unread, addRecipient, completeTransfer, completeSwap, updateCard, orderCard],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
}

import { useCallback, useMemo, useState } from "react";

export type Op = "+" | "−" | "×" | "÷";

function compute(a: number, op: Op, b: number) {
  switch (op) {
    case "+":
      return a + b;
    case "−":
      return a - b;
    case "×":
      return a * b;
    case "÷":
      return b === 0 ? 0 : a / b;
  }
}

export function formatNumber(n: number) {
  // Small amounts (a fraction of a coin, an exchange rate for one dollar) keep their significant digits.
  if (n !== 0 && Math.abs(n) < 1) return n.toLocaleString("en-US", { maximumSignificantDigits: 4 });
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export function useCalculator() {
  const [a, setA] = useState("");
  const [op, setOp] = useState<Op | null>(null);
  const [b, setB] = useState("");

  const pressKey = useCallback(
    (key: string) => {
      const append = (cur: string) => {
        if (key === "." && cur.includes(".")) return cur;
        if (cur.replace(".", "").length >= 8) return cur;
        if (cur === "" && key === ".") return "0.";
        if (cur === "0" && key !== ".") return key;
        return cur + key;
      };
      if (op) setB((cur) => append(cur));
      else setA((cur) => append(cur));
    },
    [op],
  );

  const pressOp = useCallback(
    (next: Op) => {
      if (!a) return;
      if (op && b) {
        const r = compute(parseFloat(a), op, parseFloat(b));
        setA(String(Math.round(r * 100) / 100));
        setB("");
      }
      setOp(next);
    },
    [a, op, b],
  );

  const backspace = useCallback(() => {
    if (op && b) setB((cur) => cur.slice(0, -1));
    else if (op) setOp(null);
    else setA((cur) => cur.slice(0, -1));
  }, [op, b]);

  const reset = useCallback(() => {
    setA("");
    setOp(null);
    setB("");
  }, []);

  const result = useMemo(() => {
    if (!a) return 0;
    if (op && b) return Math.round(compute(parseFloat(a), op, parseFloat(b)) * 100) / 100;
    return parseFloat(a) || 0;
  }, [a, op, b]);

  const hasExpression = Boolean(op && b);
  const isReady = result > 0 && !(op && !b);

  return { a, op, b, result, hasExpression, isReady, pressKey, pressOp, backspace, reset };
}

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, ScanLine } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BottomSheet } from "@/components/BottomSheet";
import { seedRecipients, type Recipient } from "@/data/people";
import { cn } from "@/lib/utils";

const SIZE = 29;

/** A repeatable pattern with the three corner squares a QR code has. Decorative: it does not encode the text. */
function useMatrix(seed: string) {
  return useMemo(() => {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    let s = h >>> 0;
    const rand = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const inFinder = (x: number, y: number) =>
      (x < 8 && y < 8) || (x >= SIZE - 8 && y < 8) || (x < 8 && y >= SIZE - 8);
    const finder = (x: number, y: number) => {
      const fx = x < 8 ? x : x - (SIZE - 8);
      const fy = y < 8 ? y : y - (SIZE - 8);
      if (fx === 7 || fy === 7) return false;
      const ring = Math.max(Math.abs(fx - 3), Math.abs(fy - 3));
      return ring !== 2;
    };
    let d = "";
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const on = inFinder(x, y) ? finder(x, y) : rand() > 0.52;
        if (on) d += `M${x} ${y}h1v1h-1z`;
      }
    return d;
  }, [seed]);
}

function FakeQr({ seed }: { seed: string }) {
  const d = useMatrix(seed);
  return (
    <svg
      viewBox={`-2 -2 ${SIZE + 4} ${SIZE + 4}`}
      className="size-full"
      shapeRendering="crispEdges"
      role="img"
      aria-label="QR code"
    >
      <rect x={-2} y={-2} width={SIZE + 4} height={SIZE + 4} fill="#fff" />
      <path d={d} fill="#0e1216" />
    </svg>
  );
}

type Props = {
  open: boolean;
  onClose: () => void;
  /** Which side opens first. */
  initial?: "show" | "scan";
  /** Show the Scan tab. Off when the sheet is only for receiving one coin. */
  allowScan?: boolean;
  /** What the QR stands for, for the heading and the copy row. */
  label: string;
  value: string;
  /** Called when the (pretend) scan finds someone to pay. */
  onScanned?: (r: Recipient) => void;
};

export function QrSheet({ open, onClose, initial = "show", allowScan = true, label, value, onScanned }: Props) {
  const [tab, setTab] = useState<"show" | "scan">(initial);
  const [found, setFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const target = seedRecipients[0];

  useEffect(() => {
    if (open) {
      setTab(initial);
      setFound(false);
      setCopied(false);
    }
  }, [open, initial]);

  // There is no camera here: after a moment the viewfinder "finds" a code.
  useEffect(() => {
    if (!open || tab !== "scan" || found) return;
    const t = setTimeout(() => setFound(true), 2600);
    return () => clearTimeout(t);
  }, [open, tab, found]);

  const copy = () => {
    void navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <BottomSheet open={open} onClose={onClose} title={tab === "show" ? label : "Scan QR code"}>
      {allowScan && (
        <div className="mb-4 flex justify-center">
          <Tabs value={tab} onValueChange={(v) => setTab(v as "show" | "scan")}>
            <TabsList className="rounded-full bg-neutral-100 p-1">
              <TabsTrigger value="show" className="px-4 py-1.5 text-[12px] data-[state=active]:bg-white data-[state=active]:shadow-sm">
                My code
              </TabsTrigger>
              <TabsTrigger value="scan" className="px-4 py-1.5 text-[12px] data-[state=active]:bg-white data-[state=active]:shadow-sm">
                Scan
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      )}

      {tab === "show" ? (
        <motion.div
          key="show"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="flex flex-col items-center pb-2"
        >
          <div className="size-[220px] rounded-[24px] bg-white p-3 shadow-[0_10px_30px_-12px_rgba(16,24,20,0.35)] ring-1 ring-neutral-200">
            <FakeQr seed={value} />
          </div>
          <button
            onClick={copy}
            className="mt-5 flex max-w-full items-center gap-2 rounded-full bg-neutral-100 px-4 py-2.5 text-[13px] font-medium text-neutral-600 outline-none active:scale-[0.98]"
          >
            <span className="truncate">{value}</span>
            {copied ? (
              <Check className="size-4 shrink-0 text-gain" strokeWidth={2.6} />
            ) : (
              <Copy className="size-4 shrink-0" strokeWidth={2.2} />
            )}
          </button>
          <p className="mt-3 text-center text-[12px] text-neutral-400">
            {copied ? "Copied to clipboard" : "Tap to copy"}
          </p>
        </motion.div>
      ) : (
        <motion.div
          key="scan"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="flex flex-col items-center pb-2"
        >
          <div className="relative size-[240px] overflow-hidden rounded-[24px] bg-ink">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(34,181,115,0.14),transparent_70%)]" />
            {[
              "left-4 top-4 border-l-[3px] border-t-[3px] rounded-tl-[12px]",
              "right-4 top-4 border-r-[3px] border-t-[3px] rounded-tr-[12px]",
              "left-4 bottom-4 border-b-[3px] border-l-[3px] rounded-bl-[12px]",
              "right-4 bottom-4 border-b-[3px] border-r-[3px] rounded-br-[12px]",
            ].map((c) => (
              <span key={c} className={cn("absolute size-9 border-lime", c)} />
            ))}
            {!found ? (
              <motion.span
                className="absolute inset-x-6 h-0.5 rounded-full bg-lime shadow-[0_0_14px_3px_rgba(34,181,115,0.6)]"
                initial={{ top: "14%" }}
                animate={{ top: ["14%", "84%", "14%"] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              />
            ) : (
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 18 }}
                className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-lime text-ink"
              >
                <Check className="size-8" strokeWidth={3} />
              </motion.span>
            )}
            {!found && <ScanLine className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 text-white/15" strokeWidth={1.4} />}
          </div>

          {!found ? (
            <p className="mt-5 text-[13px] text-neutral-500">Point at a Crox QR code to pay someone</p>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="mt-5 flex w-full items-center gap-3 rounded-[20px] bg-neutral-100 p-3"
            >
              <Avatar className="size-11">
                <AvatarImage src={target.avatar} />
                <AvatarFallback>{target.name[0]}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold">{target.name}</p>
                <p className="truncate text-[12px] text-neutral-500">{target.handle}</p>
              </div>
              <Button
                className="h-10 px-5 text-[13px]"
                onClick={() => {
                  onClose();
                  onScanned?.(target);
                }}
              >
                Pay
              </Button>
            </motion.div>
          )}
          <p className="mt-3 text-[11px] text-neutral-400">Preview only. This does not use your camera.</p>
        </motion.div>
      )}
    </BottomSheet>
  );
}

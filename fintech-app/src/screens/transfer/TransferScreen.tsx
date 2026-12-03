import { useState } from "react";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Plus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BottomSheet } from "@/components/BottomSheet";
import { FlowHeader } from "@/components/FlowHeader";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import type { Recipient } from "@/data/people";
import { money } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useStore, type Mode } from "@/state/store";
import { TxGroups } from "@/screens/home/TxGroups";

type Props = {
  mode: Mode;
  onModeChange: (m: Mode) => void;
  onPick: (r: Recipient) => void;
  onSwap: () => void;
  onBack: () => void;
};

/** The transfer hub: pick what to do, pick who, and see recent transfers. */
export function TransferScreen({ mode, onModeChange, onPick, onSwap, onBack }: Props) {
  const { balance, recipients, transactions, addRecipient } = useStore();
  const [tab, setTab] = useState("all");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");

  const [whole, cents] = money(balance).split(".");
  const history = transactions
    .filter((t) => (tab === "sent" ? t.amount < 0 : tab === "received" ? t.amount > 0 : true))
    .slice(0, 12);

  const submit = () => {
    if (!name.trim()) return;
    const r = addRecipient(name, handle);
    setName("");
    setHandle("");
    setAdding(false);
    onPick(r);
  };

  return (
    <div className="home-bg relative flex h-full w-full flex-col overflow-hidden text-white">
      <FlowHeader title="Transfer" onBack={onBack} />

      <section className="shrink-0 px-6 pt-3">
        <p className="text-[13px] font-medium tracking-wide text-white/60">Available balance</p>
        <p className="mt-1 flex items-baseline gap-1.5" style={{ fontVariantNumeric: "tabular-nums" }}>
          <span className="text-[26px] font-semibold text-lime">$</span>
          <span className="text-[40px] font-bold leading-none tracking-tight">{whole}</span>
          <span className="text-[20px] font-semibold text-white/45">.{cents}</span>
        </p>

        <div className="mt-5 flex items-center gap-2.5">
          <Button
            data-action="send"
            variant="light"
            size="pill"
            onClick={() => onModeChange("send")}
            className={cn(
              "h-11 gap-2 px-5 text-[14px] active:scale-[0.97]",
              mode === "send" ? "bg-lime text-ink hover:bg-lime/90" : "bg-white/[0.12] text-white ring-1 ring-white/10 hover:bg-white/15",
            )}
          >
            <ArrowUpRight className="size-4" strokeWidth={2.6} />
            Send
          </Button>
          <Button
            data-action="request"
            variant="glass"
            size="pill"
            onClick={() => onModeChange("request")}
            className={cn(
              "h-11 gap-2 px-5 text-[14px] active:scale-[0.97]",
              mode === "request" ? "bg-lime text-ink hover:bg-lime/90" : "bg-white/[0.12] ring-1 ring-white/10",
            )}
          >
            <ArrowDownLeft className="size-4" strokeWidth={2.4} />
            Request
          </Button>
          <button
            aria-label="Swap"
            data-action="swap"
            onClick={onSwap}
            className="grid size-11 place-items-center rounded-full text-white outline-none transition-transform active:scale-90"
          >
            <ArrowLeftRight className="size-[22px]" strokeWidth={2.2} />
          </button>
        </div>
      </section>

      <WhiteSheet className="mt-6">
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pb-28 pt-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[15px] font-semibold">{mode === "send" ? "Send to" : "Request from"}</h3>
            <button className="text-[13px] font-semibold text-neutral-500 outline-none" onClick={() => setAdding(true)}>
              Add new
            </button>
          </div>
          <div className="no-scrollbar -mx-4 mt-3 flex gap-4 overflow-x-auto px-5 pb-1">
            <button className="flex shrink-0 flex-col items-center gap-1.5 outline-none" onClick={() => setAdding(true)}>
              <span className="grid size-14 place-items-center rounded-full border-[1.5px] border-dashed border-neutral-400 text-neutral-500">
                <Plus className="size-5" strokeWidth={2.2} />
              </span>
              <span className="text-[12px] font-medium text-neutral-500">New</span>
            </button>
            {recipients.map((r) => (
              <button
                key={r.id}
                data-recipient={r.id}
                onClick={() => onPick(r)}
                className="flex shrink-0 flex-col items-center gap-1.5 outline-none active:scale-95"
              >
                <Avatar className="size-14 shadow-[0_6px_16px_-8px_rgba(16,24,20,0.5)] ring-2 ring-white">
                  <AvatarImage src={r.avatar} />
                  <AvatarFallback>{r.name[0]}</AvatarFallback>
                </Avatar>
                <span className="max-w-14 truncate text-[12px] font-medium">{r.name}</span>
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between px-1">
            <h3 className="text-[15px] font-semibold">Transfers</h3>
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="sent">Sent</TabsTrigger>
                <TabsTrigger value="received">Received</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          {history.length > 0 ? (
            <TxGroups list={history} />
          ) : (
            <p className="py-10 text-center text-[13px] text-neutral-400">Nothing here yet</p>
          )}
        </div>
      </WhiteSheet>

      <BottomSheet open={adding} onClose={() => setAdding(false)} title="Add recipient">
        <div className="flex flex-col gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            className="h-11 rounded-xl bg-neutral-100 px-4 text-[15px] outline-none"
          />
          <input
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="@handle (optional)"
            className="h-11 rounded-xl bg-neutral-100 px-4 text-[15px] outline-none"
          />
          <Button className="mt-1 h-11" disabled={!name.trim()} onClick={submit}>
            {mode === "send" ? "Add and send" : "Add and request"}
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}

import { useState } from "react";
import { Search, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BottomSheet } from "@/components/BottomSheet";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import { BottomNav, type NavKey } from "@/components/phone/BottomNav";
import { accounts, type Account, type Recipient } from "@/data/people";
import { useStore } from "@/state/store";
import "./recipients.css";

type Props = {
  onPick: (r: Recipient) => void;
  onNavigate: (key: NavKey) => void;
};

export function RecipientsScreen({ onPick, onNavigate }: Props) {
  const { recipients, addRecipient } = useStore();
  const [tab, setTab] = useState("all");
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");

  const q = query.trim().toLowerCase();
  const people = recipients.filter((r) => !q || r.name.toLowerCase().includes(q) || r.handle.toLowerCase().includes(q));
  const list = accounts.filter(
    (a) => (tab === "all" || a.mine) && (!q || a.name.toLowerCase().includes(q) || a.bank.toLowerCase().includes(q)),
  );

  const pickAccount = (a: Account) => onPick({ id: a.id, name: a.name, handle: a.bank, avatar: a.avatar });

  const submit = () => {
    if (!name.trim()) return;
    const r = addRecipient(name, handle);
    setName("");
    setHandle("");
    setAdding(false);
    onPick(r);
  };

  return (
    <div className="recipients-bg relative flex h-full w-full flex-col overflow-hidden text-white">
      <header className="flex shrink-0 items-center justify-between px-6 pb-5 pt-[calc(env(safe-area-inset-top)+16px)]">
        <h1 className="text-[26px] font-semibold tracking-tight">Recipients</h1>
        <Button
          variant="glass"
          size="sm"
          className="h-7 bg-white/[0.14] text-[11px]"
          onClick={() => setAdding(true)}
        >
          Add
        </Button>
      </header>

      <div className="no-scrollbar grid max-h-[46%] shrink-0 grid-cols-3 gap-y-7 overflow-y-auto px-6 pb-6">
        {people.map((r) => (
          <button
            key={r.id}
            data-recipient={r.id}
            onClick={() => onPick(r)}
            className="flex flex-col items-center text-center outline-none"
          >
            <Avatar className="recipient-avatar size-[60px]">
              <AvatarImage src={r.avatar} />
              <AvatarFallback>{r.name[0]}</AvatarFallback>
            </Avatar>
            <span className="mt-2 max-w-[96px] truncate text-[14px] font-semibold">{r.name}</span>
            <span className="mt-0.5 max-w-[96px] truncate text-[10px] text-white/40">{r.handle}</span>
          </button>
        ))}
        {people.length === 0 && (
          <p className="col-span-3 text-center text-[13px] text-white/40">No recipients found</p>
        )}
      </div>

      <WhiteSheet>
        <div className="flex shrink-0 items-center justify-between px-5 pb-2 pt-4">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="mine">My accounts</TabsTrigger>
            </TabsList>
          </Tabs>
          <button
            aria-label="Search"
            className="p-1 text-neutral-400 outline-none"
            onClick={() => {
              setSearching((s) => !s);
              setQuery("");
            }}
          >
            {searching ? <X className="size-4" strokeWidth={2.2} /> : <Search className="size-4" strokeWidth={2.2} />}
          </button>
        </div>
        {searching && (
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="mx-5 mb-2 h-9 shrink-0 rounded-full bg-neutral-100 px-4 text-[13px] text-ink outline-none"
          />
        )}
        <ul className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-28">
          {list.map((a) => (
            <li key={a.id}>
              <button
                onClick={() => pickAccount(a)}
                className="flex w-full items-center gap-3 px-5 py-[11px] text-left outline-none active:bg-neutral-50"
              >
                <Avatar className="size-8">
                  <AvatarImage src={a.avatar} />
                  <AvatarFallback>{a.name[0]}</AvatarFallback>
                </Avatar>
                <span className="flex-1 text-[14px] font-semibold">{a.name}</span>
                <span className="text-[11px] text-neutral-400">{a.bank}</span>
              </button>
            </li>
          ))}
          {list.length === 0 && (
            <li className="px-5 py-8 text-center text-[13px] text-neutral-400">No accounts found</li>
          )}
        </ul>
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
            Add and send
          </Button>
        </div>
      </BottomSheet>

      <BottomNav active="recipients" onNavigate={onNavigate} />
    </div>
  );
}

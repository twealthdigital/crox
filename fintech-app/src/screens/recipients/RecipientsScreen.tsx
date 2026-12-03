import { Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBar } from "@/components/phone/StatusBar";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import { accounts, recipients, type Recipient } from "@/data/people";
import "./recipients.css";

export function RecipientsScreen({ onPick }: { onPick: (r: Recipient) => void }) {
  return (
    <div className="recipients-bg relative h-full w-full text-white">
      <StatusBar />

      <header className="absolute inset-x-0 top-[66px] flex items-center justify-between px-6">
        <h1 className="text-[26px] font-semibold tracking-tight">Recipients</h1>
        <Button variant="glass" size="sm" className="h-7 bg-white/[0.14] text-[11px]">
          Add
        </Button>
      </header>

      <div className="absolute inset-x-6 top-[140px] grid grid-cols-3 gap-y-7">
        {recipients.map((r) => (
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
            <span className="mt-2 text-[14px] font-semibold">{r.name}</span>
            <span className="mt-0.5 max-w-[96px] truncate text-[10px] text-white/40">
              {r.handle}
            </span>
          </button>
        ))}
      </div>

      <WhiteSheet className="top-[470px] bottom-0">
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="mine">My accounts</TabsTrigger>
            </TabsList>
          </Tabs>
          <Search className="size-4 text-neutral-400" strokeWidth={2.2} />
        </div>
        <ul>
          {accounts.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-5 py-[11px]">
              <Avatar className="size-8">
                <AvatarImage src={a.avatar} />
                <AvatarFallback>{a.name[0]}</AvatarFallback>
              </Avatar>
              <span className="flex-1 text-[14px] font-semibold">{a.name}</span>
              <span className="text-[11px] text-neutral-400">{a.bank}</span>
            </li>
          ))}
        </ul>
      </WhiteSheet>
    </div>
  );
}

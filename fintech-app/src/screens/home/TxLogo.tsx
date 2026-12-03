import { Apple, ArrowLeftRight, AtSign, Orbit } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { TxKind } from "@/data/transactions";
import { cn } from "@/lib/utils";

const styles: Record<TxKind, string> = {
  apple: "bg-black text-white",
  threads: "bg-black text-white",
  exoplan: "bg-emerald-900 text-emerald-200",
  orange: "bg-orange-500 text-white",
  person: "bg-neutral-100 text-ink",
  swap: "bg-[#12261d] text-lime",
};

export function TxLogo({
  kind,
  avatar,
  name,
  className,
}: {
  kind: TxKind;
  avatar?: string;
  name?: string;
  className?: string;
}) {
  if (kind === "person") {
    return (
      <Avatar className={cn("size-9 shrink-0", className)}>
        <AvatarImage src={avatar} />
        <AvatarFallback>{name?.[0] ?? "?"}</AvatarFallback>
      </Avatar>
    );
  }
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full",
        styles[kind],
        className,
      )}
    >
      {kind === "apple" && <Apple className="size-[18px]" fill="currentColor" strokeWidth={0} />}
      {kind === "threads" && <AtSign className="size-[18px]" strokeWidth={2.4} />}
      {kind === "exoplan" && <span className="text-[11px] font-bold">31</span>}
      {kind === "orange" && <Orbit className="size-[18px]" strokeWidth={2.4} />}
      {kind === "swap" && <ArrowLeftRight className="size-[17px]" strokeWidth={2.4} />}
    </span>
  );
}

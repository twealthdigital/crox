import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Plus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { Recipient } from "@/data/people";
import { useStore } from "@/state/store";
import { cn } from "@/lib/utils";

function Face({ person, className }: { person: Recipient; className?: string }) {
  return (
    <Avatar className={className}>
      <AvatarImage src={person.avatar} />
      <AvatarFallback>{person.name[0]}</AvatarFallback>
    </Avatar>
  );
}

/** The recipient card on the send page. Tap it to switch person or add a custom one. */
export function RecipientPicker({ value, onChange }: { value: Recipient; onChange: (r: Recipient) => void }) {
  const { recipients, addRecipient } = useStore();
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");

  const close = () => {
    setOpen(false);
    setCustom(false);
    setName("");
    setHandle("");
  };
  const pick = (r: Recipient) => {
    onChange(r);
    close();
  };
  const submit = () => name.trim() && pick(addRecipient(name, handle));
  const field = "h-11 w-full rounded-xl bg-neutral-100 px-4 text-[15px] outline-none";

  return (
    <div className="relative mt-3.5">
      {open && <button type="button" aria-label="Close list" onClick={close} className="fixed inset-0 z-20 cursor-default outline-none" />}
      <button
        type="button"
        data-recipient
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
        className="relative z-30 flex w-full items-center gap-3 rounded-[20px] bg-neutral-50 px-3.5 py-2.5 text-left outline-none ring-1 ring-neutral-100 active:bg-neutral-100"
      >
        <Face person={value} className="size-10" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px] font-semibold leading-tight">{value.name}</span>
          <span className="block truncate text-[13px] text-neutral-500">USD · 7642</span>
        </span>
        <ChevronDown className={cn("size-5 text-neutral-400 transition-transform", open && "rotate-180")} strokeWidth={2.2} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            data-recipient-menu
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98, pointerEvents: "none" }}
            transition={{ duration: 0.16 }}
            className="absolute inset-x-0 top-full z-30 mt-2 origin-top overflow-hidden rounded-[20px] bg-white shadow-[0_18px_44px_-14px_rgba(14,18,22,0.35)] ring-1 ring-neutral-200"
          >
            {custom ? (
              <div className="flex flex-col gap-2.5 p-3">
                <input autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="Name" className={field} />
                <input value={handle} onChange={(e) => setHandle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="@handle (optional)" className={field} />
                <Button className="h-11" disabled={!name.trim()} onClick={submit}>
                  Use this person
                </Button>
              </div>
            ) : (
              <>
                <ul className="no-scrollbar max-h-[min(300px,40vh)] overflow-y-auto p-1.5">
                  {recipients.map((r) => (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => pick(r)}
                        className={cn("flex w-full items-center gap-3 rounded-2xl px-2.5 py-2 text-left outline-none active:bg-neutral-100", r.id === value.id && "bg-neutral-50")}
                      >
                        <Face person={r} className="size-9" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold leading-tight">{r.name}</span>
                          <span className="block truncate text-[12px] text-neutral-400">{r.handle}</span>
                        </span>
                        {r.id === value.id && <Check className="size-[18px] text-gain" strokeWidth={2.6} />}
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => setCustom(true)} className="flex w-full items-center gap-3 border-t border-neutral-100 px-4 py-3 text-left outline-none active:bg-neutral-100">
                  <span className="grid size-9 place-items-center rounded-full border border-dashed border-neutral-400 text-neutral-500">
                    <Plus className="size-4" strokeWidth={2.4} />
                  </span>
                  <span className="text-[15px] font-semibold">Custom person</span>
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

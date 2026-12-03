import { Button } from "@/components/ui/button";

export type ScreenKey = "home" | "cards" | "recipients" | "send" | "success";

const screens: { key: ScreenKey; label: string }[] = [
  { key: "home", label: "Home" },
  { key: "cards", label: "Cards" },
  { key: "recipients", label: "Recipients" },
  { key: "send", label: "Send" },
  { key: "success", label: "Success" },
];

export function ScreenSwitcher({
  active,
  onChange,
}: {
  active: ScreenKey;
  onChange: (key: ScreenKey) => void;
}) {
  return (
    <div className="flex gap-1.5 rounded-full bg-white p-1 shadow-sm ring-1 ring-black/5">
      {screens.map((s) => (
        <Button
          key={s.key}
          size="sm"
          variant={active === s.key ? "default" : "ghost"}
          onClick={() => onChange(s.key)}
        >
          {s.label}
        </Button>
      ))}
    </div>
  );
}

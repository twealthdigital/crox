import { useId, useRef, useState } from "react";

type Props = {
  data: number[];
  /** Called with the index under the finger, or null when it lifts. */
  onScrub?: (index: number | null) => void;
  className?: string;
};

/**
 * Area chart that stretches to fill its box. Press and drag across it to read the price at any point;
 * a dot and a guide line follow the finger.
 */
export function PriceChart({ data, onScrub, className }: Props) {
  const gid = useId();
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<number | null>(null);

  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const n = data.length;
  const up = data[n - 1] >= data[0];
  const color = up ? "#22b573" : "#ff6b70";
  const y = (v: number) => 6 + (1 - (v - min) / span) * 88;
  const line = data.map((v, i) => `${i === 0 ? "M" : "L"}${((i / (n - 1)) * 100).toFixed(2)} ${y(v).toFixed(2)}`).join(" ");

  const set = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const i = Math.max(0, Math.min(n - 1, Math.round(((clientX - r.left) / r.width) * (n - 1))));
    setAt(i);
    onScrub?.(i);
  };
  const clear = () => {
    setAt(null);
    onScrub?.(null);
  };

  return (
    <div
      ref={box}
      data-chart
      className={`relative touch-none select-none ${className ?? ""}`}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        set(e.clientX);
      }}
      onPointerMove={(e) => e.buttons > 0 || e.pointerType === "mouse" ? set(e.clientX) : undefined}
      onPointerUp={clear}
      onPointerCancel={clear}
      onPointerLeave={(e) => e.pointerType === "mouse" && clear()}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.32" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${line} L100 100 L0 100 Z`} fill={`url(#${gid})`} />
        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {at !== null && (
        <>
          <span
            className="pointer-events-none absolute inset-y-0 w-px bg-white/30"
            style={{ left: `${(at / (n - 1)) * 100}%` }}
          />
          <span
            className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-white/20"
            style={{ left: `${(at / (n - 1)) * 100}%`, top: `${y(data[at])}%`, background: color }}
          />
        </>
      )}
    </div>
  );
}

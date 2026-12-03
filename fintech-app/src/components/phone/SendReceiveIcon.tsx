import type { SVGProps } from "react";

/** Send + receive: one arrow going up (send), one coming down (receive). Matches lucide's props. */
export function SendReceiveIcon({ strokeWidth = 2, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d="M8 20V5" />
      <path d="M3.5 9.5 8 5l4.5 4.5" />
      <path d="M16 4v15" />
      <path d="M11.5 14.5 16 19l4.5-4.5" />
    </svg>
  );
}

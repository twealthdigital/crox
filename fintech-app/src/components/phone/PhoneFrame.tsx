import type { ReactNode } from "react";

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="phone-frame" data-phone-frame>
      <div className="phone-screen" data-phone-screen>
        {children}
        <div className="dynamic-island" />
      </div>
    </div>
  );
}

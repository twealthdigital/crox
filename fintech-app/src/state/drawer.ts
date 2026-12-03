import { createContext } from "react";

/** How a page header talks to the shell's notifications drawer. */
export const DrawerContext = createContext<{
  /** True from the moment the drawer opens until it has fully gone. */
  covering: boolean;
  openDrawer: (hideBack: boolean) => void;
}>({ covering: false, openDrawer: () => {} });

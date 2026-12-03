import { createContext } from "react";

/** Lets a page header ask the shell to slide the current page aside for the notifications drawer. */
export const PushContext = createContext<(pushed: boolean) => void>(() => {});

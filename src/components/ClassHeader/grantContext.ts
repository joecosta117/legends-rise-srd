import { createContext } from "react";

// Set only when the granted action is present separately on the sheet.
export const GrantContext = createContext<string | undefined>(undefined);

export const SummonElement = createContext<string | undefined>(undefined);

export const DualClassGrant = createContext(false);

import { createContext } from "react";

// Accordion bodies can omit the heading. A sheet supplies its resolved instance.
export const AbilityContext = createContext<{
  name: string;
  actType?: string;
  details?: () => string[];
  frequency?: string;
} | null>(null);

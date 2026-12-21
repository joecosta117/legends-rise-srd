import { createContext } from "react";
import type { ClassSection } from "./ClassTabs";

export const ReferenceNavigation = createContext<
  ((section: ClassSection) => void) | null
>(null);

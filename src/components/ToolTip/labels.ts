import { createContext } from "react";

export const StaticTooltips = createContext(false);

export const tooltipLabels: Record<string, string> = {
  shaken: "shaken",
  shakenVal: "shaken value",
  regen: "regeneration",
  heal: "heal",
  heals: "heals",
  night: "night vision",
  blind: "blind vision",
};

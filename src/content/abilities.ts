import type { ComponentProps } from "react";
import type AbilityCard from "../components/AbilityCard";

export type AbilityContent = Omit<
  ComponentProps<typeof AbilityCard>,
  "name" | "actType" | "accordion" | "featureHeading"
>;

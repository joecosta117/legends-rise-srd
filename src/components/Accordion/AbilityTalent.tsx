import type { ComponentProps } from "react";
import AbilityCard from "../AbilityCard";
import { TalentAccordion } from "./TalentAccordion";

type AbilityTalentProps = Omit<
  ComponentProps<typeof AbilityCard>,
  "accordion" | "featureHeading"
> & {
  name: string;
  actType: string;
  prerequisite?: string;
};

export function AbilityTalent({
  prerequisite,
  ...ability
}: AbilityTalentProps) {
  return (
    <TalentAccordion
      title={ability.name}
      actType={ability.actType}
      prerequisite={prerequisite}
    >
      <AbilityCard {...ability} accordion />
    </TalentAccordion>
  );
}

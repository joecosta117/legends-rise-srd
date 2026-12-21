import { use } from "react";
import { ordinaryExperiences, type HeroDraft } from "../../character/drafts";
import {
  experienceAllowance,
  experienceGrants,
} from "../../character/experiences";
import { checkAncestry } from "../../character/references";
export function useExperiences(draft: HeroDraft) {
  const ancestry = draft.ancestry && use(checkAncestry(draft.ancestry)).details;
  const grants = [
    ...(draft.sheet ? use(experienceGrants(draft.sheet.abilities)) : []),
    ...(ancestry ? use(experienceGrants(ancestry.abilities)) : []),
  ];
  const limit = experienceAllowance(draft.level, grants);
  // Legacy custom abilities can offer additional experience fields.
  const required = experienceAllowance(
    draft.level,
    grants.filter(
      (g) =>
        !draft.sheet?.abilities.some((a) => "custom" in a && a.custom === g),
    ),
  );
  const values = ordinaryExperiences(draft);
  const count = values.filter((v) => v.trim()).length;
  return {
    outstanding: Math.max(0, required - count),
    grants,
    limit,
    values,
    count,
    remaining: Math.max(0, limit - count),
  };
}

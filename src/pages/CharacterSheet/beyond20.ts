import {
  useRollPreference,
  useSharing,
} from "../../components/DiceRoller/sharing";
import type { Roll } from "./dice";
import {
  abilityTitle,
  abilityFields,
  abilityUpgrades,
  type SharedAbility,
} from "./abilityMessage";
// Only literal names may enter chat, including the speaker metadata.
// Exclude macro, command, template, link and inline dice syntax.
function chatName(value: string, fallback: string) {
  return (
    value
      .replace(/[^\p{L}\p{M}\p{N}'’ .-]+/gu, " ")
      .replace(/ +/g, " ")
      .slice(0, 80)
      .trim() || fallback
  );
}

function includeName(value: string | null) {
  return value !== "false";
}

export function useRollSharing(heroName: string) {
  const sharing = useSharing("legends-rise.roll20");
  const characterName = useRollPreference(
    "legends-rise.roll20.includeCharacterName",
    includeName,
  );
  function publish(ability: SharedAbility | string | undefined, result?: Roll) {
    if (!sharing.enabled) return;
    const hero = chatName(heroName, "Unnamed Hero");
    const name = chatName(
      typeof ability === "object" ? abilityTitle(ability) : (ability ?? ""),
      "d20 Roll",
    );
    const title =
      (characterName.value ? hero + " • " : "") +
      name +
      (result?.rerolls.length ? " • Hero Point" : "");
    const fields =
      typeof ability === "object" ? abilityFields(ability, !result) : [];
    const upgrades =
      typeof ability === "object" ? abilityUpgrades(ability) : undefined;
    sharing.publish(hero, name, title, fields, result, upgrades);
  }
  return {
    ...sharing,
    characterName,
    shareAbility: (power: SharedAbility) => publish(power),
    shareRoll: (result: Roll, ability?: SharedAbility | string) =>
      publish(ability, result),
  };
}

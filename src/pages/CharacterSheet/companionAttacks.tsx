import { displayName } from "../../content/classStats";
import { isValidElement } from "react";
import type { CompanionProfiles } from "../../character/companions";
import { strike } from "../../content/combat/strike";
import type { SheetAbility } from "../../character/abilities";
import type { SharedAbility } from "./abilityMessage";

export type Profile = Required<CompanionProfiles>[keyof CompanionProfiles];
type Summon = NonNullable<CompanionProfiles["major"]>;

export const groupAttack =
  "Same zone and target, one roll. Multiply base damage by the number of attacking minions.";

export function criticalEffect(p: Summon) {
  const crit = p.melee?.onCritical;
  if (!crit) return;
  return crit.ongoingDamage
    ? crit.ongoingDamage + " ongoing " + p.melee?.damageType + " damage"
    : "Seized (next turn ends)";
}

export function growthOption(p: Summon) {
  const growth = p.conditional.growth;
  if (!growth) return;
  return (
    "Large can make same-zone melee attacks with " +
    growth.largeMisfortune +
    " Misfortune." +
    (growth.huge
      ? " Huge engages everyone in its zone without this penalty."
      : "")
  );
}

export function conditionalStrike(p: Profile) {
  if ("commandWithMarkPrey" in p && p.melee.againstPrey)
    return (
      "Against marked prey · +" + p.melee.againstPrey.extraDamage + " damage"
    );
  if ("hexChallenger" in p && p.melee.againstHex) {
    const hex = p.melee.againstHex;
    return (
      "Against a Hex target · " +
      (hex.extraDamage
        ? "+" + hex.extraDamage + " damage"
        : "On success, " + hex.onSuccess + " (next turn ends)")
    );
  }
}

function damage(a: { damage: number; damageType?: string }) {
  return a.damage + " " + a.damageType + " damage";
}

export function companionStrike(p: Profile, ranged: boolean) {
  const attack = ranged ? "farStrike" in p && p.farStrike : p.melee;
  if (!attack) return;
  const group = "groupAttack" in attack && attack.groupAttack;
  const conditional = conditionalStrike(p);
  const pounce =
    "traits" in p && "pounceOnSuccess" in attack && attack.pounceOnSuccess
      ? p.traits?.find((t) => t.only === "land")?.description
      : undefined;
  const far = "range" in attack;
  const power = {
    id: p.abilityId + (far ? ":far" : ":melee"),
    attacker: p.name,
    meleeOption: !far && "conditional" in p ? growthOption(p) : undefined,
    name: far ? "Far Strike" : "Melee Strike",
    type: strike.card.actType,
    body: {
      descriptor: "",
      frequency: strike.card.frequency,
      keywords: far ? "Magical, Ranged" : "Melee",
      target: far
        ? "1 creature within " + attack.range + " zones"
        : "1 engaged creature",
      defense: attack.defense,
      damage: damage(attack) + (group ? " per attacking minion" : ""),
      critical: "conditional" in p ? criticalEffect(p) : undefined,
      effect: group ? "Group attack · " + groupAttack : conditional,
      success: pounce || undefined,
    },
  } satisfies SharedAbility & { id: string };
  return { power, attack };
}

// Resolve the same learned action from Combat, Hero or the profile. A card
// shared by both summons keeps both amounts until a profile is specified.
export function companionAction(
  ability: SheetAbility,
  id: string,
  contentId: string | undefined,
  { major, minor }: CompanionProfiles,
  profile?: Profile,
): SheetAbility & Pick<SharedAbility, "attacker" | "meleeOption"> {
  const body = ability.body;
  if (typeof body === "string" || isValidElement(body)) return ability;
  if (major?.enhancementAbilityId === id) {
    const action = major.enhancement;
    if (!action) return { ...ability, attacker: major.name };
    const success = action.onSuccess;
    return {
      ...ability,
      attacker: major.name,
      meleeOption: "groupAttack" in action ? growthOption(major) : undefined,
      body: {
        ...body,
        defense: action.defense,
        damage: damage(action),
        success: success?.temporaryHP
          ? (success.recipient === "ally" ? "Ally" : "Major summon") +
            " gains " +
            success.temporaryHP +
            " temporary HP (scene ends)"
          : body.success,
      },
    };
  }
  if (
    !contentId ||
    contentId !==
      (major?.explosiveSacrifice ?? minor?.explosiveSacrifice)?.sourceId
  )
    return ability;
  const options = [minor, major].flatMap((p) =>
    p?.explosiveSacrifice && (!profile || p === profile)
      ? [{ name: p.name, attack: p.explosiveSacrifice }]
      : [],
  );
  const first = options[0];
  if (!first) return ability;
  return {
    ...ability,
    attacker: options.map((o) => o.name).join(" or "),
    body: {
      ...body,
      defense: first.attack.defense,
      damage:
        options.length === 1 ? (
          damage(first.attack)
        ) : (
          <span>
            {options.map((o) => (
              <span key={o.name}>
                {o.name} · {damage(o.attack)}
                <br />
              </span>
            ))}
          </span>
        ),
    },
  };
}

export function strikeText(attack: {
  attackBonus: number;
  defense?: string;
  damage: number;
  damageType?: string;
}) {
  return (
    (attack.attackBonus >= 0 ? "+" : "") +
    attack.attackBonus +
    " vs " +
    attack.defense +
    " · " +
    attack.damage +
    " " +
    attack.damageType
  );
}

export function summonReferences(p: Summon) {
  const c = p.conditional;
  const action = p.enhancement;
  const effect = action?.onSuccess;
  const extra = effect?.temporaryHP
    ? " · " +
      effect.temporaryHP +
      " temp HP for " +
      (effect.recipient === "ally" ? "ally" : "summon") +
      " on success"
    : effect?.condition
      ? " · " + displayName(effect.condition) + " on success"
      : "";

  const talent = (slug: string, detail?: string) => ({
    id: "class.summoner." + slug,
    detail,
  });
  const talents = [
    p.group?.masterConjurer && talent("master-conjurer"),
    p.group?.endlessArmy && talent("endless-army"),
    p.doubleConjuring && talent("double-conjuring"),
    c.absorbLife &&
      talent("absorb-life", "Heal summon " + c.absorbLife.heal + " HP"),
    c.destructiveAura &&
      talent(
        "destructive-aura",
        c.destructiveAura.damage +
          " " +
          c.destructiveAura.damageType +
          " damage",
      ),
    c.elementalThroes &&
      talent(
        "elemental-throes",
        c.elementalThroes.damage +
          " " +
          c.elementalThroes.damageType +
          " on death",
      ),
    c.damningSummons &&
      talent("damning-summons", c.damningSummons.targets + " targets"),
    c.invigoratingSummons &&
      talent(
        "invigorating-summons",
        c.invigoratingSummons.temporaryHP + " temporary HP",
      ),
    c.rapidReconstruction &&
      talent(
        "rapid-reconstruction",
        c.rapidReconstruction.manaCost +
          " mana · Heal " +
          c.rapidReconstruction.heal +
          " HP",
      ),
    c.sentinelsSacrifice && talent("sentinels-sacrifice"),
    c.umbralEntrance && talent("umbral-entrance"),
    c.loyalDefender && talent("loyal-defender"),
    c.coordinatedMovement && talent("coordinated-movement"),
    c.spellConduit && talent("spell-conduit"),
  ].filter((entry) => !!entry);
  return {
    action: action && {
      id: action.abilityId,
      detail: strikeText(action) + extra,
    },
    explosion: p.explosiveSacrifice && {
      id: p.explosiveSacrifice.sourceId,
      detail: strikeText(p.explosiveSacrifice),
    },
    talents,
  };
}

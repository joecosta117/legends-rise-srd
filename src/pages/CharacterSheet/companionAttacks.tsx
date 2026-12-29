import { displayName } from "../../content/classStats";
import ToolTip from "../../components/ToolTip";
import Monster from "../../components/Monster";
import { Link } from "react-router-dom";
import {
  loyalDefenderReaction,
  spellConduitOrigin,
  allyChoice,
  temporaryHitPoints,
  meleeStrikeInstruction,
  throesTrigger,
  primalBeastCommands,
  undeadTrigger,
  undeadExceptions,
  aberrationTrigger,
} from "../../content/classes/shared";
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

type Beast = NonNullable<CompanionProfiles["beast"]>;
type Familiar = NonNullable<CompanionProfiles["empowered"]>;

export function companionVariant(p: Profile) {
  return [
    "element" in p && p.element,
    "commandWithMarkPrey" in p && p.type,
    p.creatureType,
  ]
    .filter(Boolean)
    .map((v) => displayName(String(v)))
    .join(" ");
}

export function movement(p: Profile) {
  return Object.entries(p.speeds)
    .map(([type, speed]) => displayName(type) + " " + speed)
    .join(" · ");
}

// Keep the Monster element intact for the existing rich clipboard serializer.
function creatureBlock(p: Profile) {
  const far = "farStrike" in p && p.farStrike;
  return (
    <Monster
      summons
      name={p.name}
      type={p.size + " " + companionVariant(p)}
      hp={p.maxHP}
      guard={p.guard}
      spirit={p.spirit}
      pb={p.proficiencyBonus}
      speeds={
        movement(p) +
        ("underwaterBreathing" in p && p.underwaterBreathing
          ? " · Underwater breathing"
          : "")
      }
      vision={p.nightVision ? "Night Vision" : undefined}
      resistances={p.resistances.join(", ")}
      weaknesses={p.weaknesses.join(", ")}
      traits={"traits" in p ? p.traits : undefined}
      basicMelee={p.melee && damage(p.melee)}
      basicRanged={far ? damage(far) + " · " + far.range + " zones" : undefined}
    />
  );
}

export function beastRules(p: Beast) {
  return (
    <>
      <p>
        You have formed a connection with a single primal spirit ({p.type} based
        animal) in the shape of a beast that accompanies you as your ally.
      </p>
      {primalBeastCommands}
    </>
  );
}

export function greaterFamiliarRule(p: Familiar) {
  if (p.undeadOvercome)
    return (
      <>
        {undeadTrigger} {p.undeadOvercome.surviveAt} {undeadExceptions}
      </>
    );
  const hex = p.melee.againstHex;
  if (hex?.onSuccess)
    return (
      <>
        {aberrationTrigger}{" "}
        <Link className="internal-link" to="/conditions#dazed">
          {hex.onSuccess}
        </Link>{" "}
        (next turn ends).
      </>
    );
  if (hex?.extraDamage)
    return (
      <>
        Your familiar deals {hex.extraDamage} additional damage when it strikes
        the target of your hex.
      </>
    );
}

// Resolve the same learned action from Combat, Hero or the profile. A card
// shared by both summons keeps both amounts until a profile is specified.
export function companionAction(
  ability: SheetAbility,
  id: string,
  contentId: string | undefined,
  { major, minor, beast, empowered }: CompanionProfiles,
  profile?: Profile,
  summonChoice?: string,
): SheetAbility & Pick<SharedAbility, "attacker" | "meleeOption"> {
  // The same learned Conjure Summons can be opened on either sheet tab.
  // Carry the profile's resolved amounts without mutating cached definitions.
  if (major && contentId === major.sourceId && ability.upgrades) {
    const { talents } = summonReferences(major);
    ability = {
      ...ability,
      upgrades: ability.upgrades.map((upgrade) => {
        const detail = talents.find((ref) => ref.id === upgrade.id)?.detail;
        return detail ? { ...upgrade, detail } : upgrade;
      }),
    };
  }
  if (contentId === "class.summoner.special-adaptations" && summonChoice) {
    const summon = major ?? minor;
    const speed =
      summon &&
      Object.entries(summon.speeds).find(([key]) => key === summonChoice)?.[1];
    const benefit =
      summonChoice === "night-vision" && summon?.nightVision ? (
        <ToolTip preset="night" />
      ) : (
        speed && (
          <>
            a {summonChoice} speed of {speed}
            {summonChoice === "swim" &&
              summon?.underwaterBreathing &&
              " and can breathe underwater"}
          </>
        )
      );
    if (benefit)
      return {
        ...ability,
        body: (
          <p>
            Your minor and major summons have {benefit}. You can take this class
            talent multiple times.
          </p>
        ),
      };
  }
  if (profile && "conditional" in profile) {
    if (contentId === "class.summoner.loyal-defender")
      return { ...ability, body: <p>{loyalDefenderReaction}</p> };
    if (profile.group && contentId === "class.summoner.spell-conduit")
      return { ...ability, body: <p>{spellConduitOrigin}</p> };
  }
  if (contentId === "class.summoner.elemental-throes") {
    const trigger = <p>{throesTrigger} damage to all engaged enemies.</p>;
    if (
      profile &&
      "conditional" in profile &&
      profile.conditional.elementalThroes
    )
      return {
        ...ability,
        detail: damage(profile.conditional.elementalThroes) + " on death",
        body: trigger,
      };
    const amounts = [minor, major].flatMap((p) =>
      p?.conditional.elementalThroes
        ? [
            <div key={p.sourceId}>
              {p.name} · {damage(p.conditional.elementalThroes)}
            </div>,
          ]
        : [],
    );
    if (amounts.length)
      return {
        ...ability,
        body: (
          <>
            {trigger}
            {amounts}
          </>
        ),
      };
  }
  if (beast?.type && contentId === beast.sourceId)
    return {
      ...ability,
      body: (
        <>
          {beastRules(beast)}
          {creatureBlock(beast)}
        </>
      ),
    };
  if (empowered?.creatureType) {
    const type = empowered.creatureType;
    if (contentId === "subclass.occultist.binder.binders-familiar")
      return {
        ...ability,
        body: (
          <p>
            You gain the familiar theme talent. Your familiar is{" "}
            {type === "fiend" ? "a" : "an"} {type}. You also gain Empower
            Familiar.
          </p>
        ),
      };
    if (contentId === "class.occultist.greater-familiar") {
      const rule = greaterFamiliarRule(empowered);
      if (rule)
        return {
          ...ability,
          body: (
            <p>
              <i>{displayName(type)}</i> · {rule}
            </p>
          ),
        };
    }
  }
  if (!profile && ability.supplement) {
    const creature = [minor, major, empowered].find(
      (p) => p?.sourceId === contentId,
    );
    if (creature?.creatureType)
      return { ...ability, supplement: creatureBlock(creature) };
  }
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
        effect: success?.temporaryHP ? (
          <span>
            {meleeStrikeInstruction}. On a success or higher,{" "}
            {success.recipient === "ally"
              ? allyChoice
              : "your major summons gains"}{" "}
            {success.temporaryHP} {temporaryHitPoints} (scene ends).
          </span>
        ) : (
          body.effect
        ),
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
  const extra = effect?.condition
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
    c.elementalThroes && talent("elemental-throes"),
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

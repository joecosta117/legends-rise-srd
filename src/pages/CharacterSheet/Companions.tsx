import { Link } from "react-router-dom";
import { isValidElement, use } from "react";
import type { CompanionProfiles } from "../../character/companions";
import { loadAbilities, loadClass } from "../../character/abilities";
import {
  validCompanionHP,
  powerLimit,
  type CompanionSlot,
} from "../../character/model";
import { displayName } from "../../content/classStats";
import AbilityCard from "../../components/AbilityCard";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { Counter } from "./Counter";
import {
  AttackControls,
  ShareAbility,
  ExpandablePower,
  type EncounterState,
} from "./Combat";
import type { SheetProps } from "./index";
import "./companions.scss";

import {
  companionAction,
  companionStrike,
  criticalEffect,
  conditionalStrike,
  groupAttack,
  growthOption,
  type Profile,
} from "./companionAttacks";
import { useRoller } from "./roller";
type Props = SheetProps & {
  profiles: CompanionProfiles;
  encounter: EncounterState;
};

function Health({
  slot,
  name,
  max,
  state,
  setState,
}: Pick<SheetProps, "state" | "setState"> & {
  slot: CompanionSlot;
  name: string;
  max: number;
}) {
  if (!validCompanionHP(max))
    return (
      <p role="status">
        Check the proficiency adjustment. Maximum HP must be a nonnegative whole
        number within the save limit. Recorded HP is unchanged.
      </p>
    );
  const saved = state.companions?.[slot];
  const hp = Math.min(max, saved?.hp ?? max);
  function change(value: number, temporaryHP = saved?.temporaryHP) {
    setState((prev) => ({
      ...prev,
      companions: { ...prev.companions, [slot]: { hp: value, temporaryHP } },
    }));
  }
  return (
    <div className="companionHealth" role="group" aria-label={name}>
      <Counter
        label="HP"
        context={name}
        health
        value={hp}
        max={max}
        onChange={change}
      />
      <Counter
        label="Temp HP"
        context={name}
        value={saved?.temporaryHP ?? 0}
        onChange={(v) => change(hp, v)}
      />
      <button
        className="button button--secondary"
        aria-label={"Restore " + name + " to Full HP"}
        disabled={hp === max}
        onClick={() => change(max)}
      >
        Full HP
      </button>
    </div>
  );
}

function strikeText(attack: {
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

function StrikeRow({ p, ranged = false }: { p: Profile; ranged?: boolean }) {
  const row = companionStrike(p, ranged);
  if (!row) return null;
  const { power, attack } = row;
  return (
    <div className="companionStrike">
      <span>
        <b>{power.name}</b> {strikeText(attack)}
        {"groupAttack" in attack && attack.groupAttack && " per minion"}
        {"range" in attack && <> · Magical, ranged · {attack.range} zones</>}
      </span>
      <AttackControls power={power} quick />
      <ShareAbility power={power} compact />
    </div>
  );
}

function Statistics({ p }: { p: Profile }) {
  const summon = "conditional" in p ? p : undefined;
  const group = summon?.group;
  const critical = summon && criticalEffect(summon);
  const conditional = conditionalStrike(p);
  const c = summon?.conditional;
  const variant = [
    summon?.element,
    "commandWithMarkPrey" in p && p.type,
    p.creatureType,
  ]
    .filter(Boolean)
    .map((v) => displayName(String(v)))
    .join(" ");
  return (
    <>
      <div className="sectionTitle">
        <h2>{p.name}</h2>
        <small>{[p.size, variant].filter(Boolean).join(" · ")}</small>
      </div>
      {!!p.pending.length && (
        <p role="status">
          Incomplete choices · Check{" "}
          {summon?.inherited ? "Heroic Archetype" : "Class and Subclass"} in the
          Hero Editor. Only known benefits are shown.
        </p>
      )}
      <div className="companionStats">
        <div className="profileLine">
          <b>Guard {p.guard}</b>
          <b>Spirit {p.spirit}</b>
          {group && <b>{p.maxHP} HP each</b>}
          <span>
            {Object.entries(p.speeds)
              .map(([type, speed]) => displayName(type) + " " + speed)
              .join(" · ")}
          </span>
          <span>{p.nightVision ? "Night Vision" : "Normal vision"}</span>
          {summon?.underwaterBreathing && <span>Underwater breathing</span>}
        </div>
        {(!!p.resistances.length || !!p.weaknesses.length) && (
          <div className="profileLine">
            {!!p.resistances.length && (
              <span>Resist · {p.resistances.join(", ")}</span>
            )}
            {!!p.weaknesses.length && (
              <span>Weak · {p.weaknesses.join(", ")}</span>
            )}
          </div>
        )}
        {group && (
          <div>
            {group.perUse} per use · Maximum {group.cap} · Track HP separately
          </div>
        )}
        {p.melee && (
          <div className="strikeLine">
            <StrikeRow p={p} />
            {summon?.farStrike && <StrikeRow p={p} ranged />}
          </div>
        )}
        {critical && <div>Critical · {critical}</div>}
        {group && <div>Group attack · {groupAttack}</div>}
        {"traits" in p &&
          p.traits?.map((t) => (
            <div key={t.name}>
              <b>{t.name}</b> · {t.description}
            </div>
          ))}
        {conditional && (
          <div>
            {conditional}
            {"commandWithMarkPrey" in p && ". Command with Mark Prey."}
          </div>
        )}
        {"manaCost" in p && (
          <div>Empower · {p.manaCost} mana · Focus until scene ends</div>
        )}
        {"undeadOvercome" in p && p.undeadOvercome && (
          <div>
            At 0 HP · Overcome to stay at {p.undeadOvercome.surviveAt} HP unless
            the damage was holy or a critical success.
          </div>
        )}
        {c?.allyOvercomeFortune && (
          <div>
            Allies in this zone · {c.allyOvercomeFortune} Fortune on overcome
            rolls
          </div>
        )}
        {c?.coverMisfortune && (
          <div>
            In cover · {c.coverMisfortune} Misfortune to target this summon
          </div>
        )}
        {summon?.conditional.growth && (
          <div>Optional size · {growthOption(summon)}</div>
        )}
        {c?.staffOfSummoning && (
          <div>
            Staff of Summoning · On conjure, {c.staffOfSummoning.single}{" "}
            temporary HP for one creature or {c.staffOfSummoning.multiple} each
            for multiple creatures until scene ends.
          </div>
        )}
      </div>
    </>
  );
}

function MinionRules() {
  const rules = use(loadClass("class.summoner")).features.find(
    (f) => f.id === "class.summoner.minion-rules",
  );
  if (!rules || !("body" in rules)) return null;
  return (
    <div className="sheetPower">
      <PowerAccordion
        variant="info"
        title={rules.name}
        content={
          <>
            <div className="sheet-rules">{rules.body}</div>
            <ShareAbility power={{ name: rules.name, body: rules.body }} />
          </>
        }
      />
    </div>
  );
}

function Actions({
  p,
  hero,
  encounter,
}: Pick<Props, "hero" | "encounter"> & { p: Profile }) {
  const definitions = use(loadAbilities(hero.abilities));
  const { profiles } = useRoller();
  // Use the learned instance for encounter state. Leave static monster
  // supplements on the reference cards in Combat and Hero.
  function card(id: string, detail?: string) {
    const index = hero.abilities.findIndex(
      (a) => a.id === id || ("contentId" in a && a.contentId === id),
    );
    const entry = hero.abilities[index];
    if (!entry) return null;
    const ability = companionAction(
      definitions[index],
      entry.id,
      "contentId" in entry ? entry.contentId : undefined,
      profiles,
      p,
    );
    const body = ability.body;
    const content =
      typeof body === "string" || isValidElement(body) ? (
        <div className="sheet-rules">{body}</div>
      ) : (
        <>
          <AbilityCard accordion {...body} />
          {entry.id === p.abilityId && (
            <div className="sheet-rules">
              <Link
                className="internal-link"
                to="/abilities-and-keywords#rules/keywords/summon"
              >
                Summon and command rules
              </Link>
            </div>
          )}
        </>
      );
    return (
      <ExpandablePower
        encounter={encounter}
        power={{
          ...ability,
          rollable: !!ability.attacker,
          id: entry.id,
          source: "",
          detail,
          limit: powerLimit(ability),
          content,
        }}
      />
    );
  }
  if ("commandWithMarkPrey" in p) {
    const feature = use(loadClass("class.ranger"))
      .subclasses.find((s) => s.id === "subclass.ranger.beastheart")
      ?.features.find((f) => f.id === p.sourceId);
    return (
      <>
        {feature && "body" in feature && (
          <div className="sheetPower">
            <PowerAccordion
              variant="info"
              title="Commands and Recovery"
              subtitle={"Heal " + p.shaken + " HP on recovery"}
              content={
                <>
                  <div className="sheet-rules">{feature.body}</div>
                  <ShareAbility
                    power={{ name: feature.name, body: feature.body }}
                  />
                </>
              }
            />
          </div>
        )}
        {p.undyingCompanion &&
          card("class.ranger.undying-companion", "Heal " + p.shaken + " HP")}
        {p.commandWithMarkPrey && card("class.ranger.dual-predators")}
        {p.doublePrey && card("class.ranger.double-prey")}
      </>
    );
  }
  if ("hexChallenger" in p)
    return (
      <>
        {card(p.abilityId)}
        {p.defensiveSacrifice && card("class.occultist.defensive-sacrifice")}
        {p.twinHex && card("class.occultist.twin-hex")}
      </>
    );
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
  const talent = (slug: string, detail?: string) =>
    card("class.summoner." + slug, detail);
  return (
    <>
      {card(p.abilityId)}
      {action && card(action.abilityId, strikeText(action) + extra)}
      {p.explosiveSacrifice &&
        card(p.explosiveSacrifice.sourceId, strikeText(p.explosiveSacrifice))}
      {p.group && <MinionRules />}
      {p.group?.masterConjurer && talent("master-conjurer")}
      {p.group?.endlessArmy && talent("endless-army")}
      {p.doubleConjuring && talent("double-conjuring")}
      {c.absorbLife &&
        talent("absorb-life", "Heal summon " + c.absorbLife.heal + " HP")}
      {c.destructiveAura &&
        talent(
          "destructive-aura",
          c.destructiveAura.damage +
            " " +
            c.destructiveAura.damageType +
            " damage",
        )}
      {c.elementalThroes &&
        talent(
          "elemental-throes",
          c.elementalThroes.damage +
            " " +
            c.elementalThroes.damageType +
            " on death",
        )}
      {c.damningSummons &&
        talent("damning-summons", c.damningSummons.targets + " targets")}
      {c.invigoratingSummons &&
        talent(
          "invigorating-summons",
          c.invigoratingSummons.temporaryHP + " temporary HP",
        )}
      {c.rapidReconstruction &&
        talent(
          "rapid-reconstruction",
          c.rapidReconstruction.manaCost +
            " mana · Heal " +
            c.rapidReconstruction.heal +
            " HP",
        )}
      {c.sentinelsSacrifice && talent("sentinels-sacrifice")}
      {c.umbralEntrance && talent("umbral-entrance")}
      {c.loyalDefender && talent("loyal-defender")}
      {c.coordinatedMovement && talent("coordinated-movement")}
      {c.spellConduit && talent("spell-conduit")}
    </>
  );
}

export default function Companions({
  profiles,
  hero,
  encounter,
  state,
  setState,
}: Props) {
  return (
    <div className="companions">
      {(["minor", "major", "beast", "empowered"] as const).map((slot) => {
        const p = profiles[slot];
        if (!p) return null;
        const double = slot === "major" && profiles.major?.doubleConjuring;
        return (
          <section key={slot} aria-label={p.name}>
            <Statistics p={p} />
            {slot !== "minor" && (
              <div className="companionVitals">
                {double && <b>Major Summon 1</b>}
                <Health
                  slot={slot}
                  name={double ? "Major Summon 1" : p.name}
                  max={p.maxHP}
                  state={state}
                  setState={setState}
                />
                {double && (
                  <>
                    <b>Major Summon 2</b>
                    <Health
                      slot="secondMajor"
                      name="Major Summon 2"
                      max={p.maxHP}
                      state={state}
                      setState={setState}
                    />
                    <label>
                      <input
                        type="checkbox"
                        checked={!!state.companions?.doubleConjuringUsed}
                        onChange={(e) => {
                          const doubleConjuringUsed = e.target.checked;
                          setState((prev) => ({
                            ...prev,
                            companions: {
                              ...prev.companions,
                              doubleConjuringUsed,
                            },
                          }));
                        }}
                      />
                      Double Conjuring used since safe rest
                    </label>
                  </>
                )}
              </div>
            )}
            <Actions p={p} hero={hero} encounter={encounter} />
          </section>
        );
      })}
    </div>
  );
}

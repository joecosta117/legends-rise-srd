import {
  auraZone,
  auraEnd,
  jointCommand,
  dualPredatorsCommand,
} from "../../content/classes/shared";
import {
  companionVariant,
  movement,
  greaterFamiliarRule,
  strikeText,
  companionStrike,
  criticalEffect,
  conditionalStrike,
  groupAttack,
  growthOption,
  type Profile,
} from "./companionAttacks";

type Controls = (
  power: NonNullable<ReturnType<typeof companionStrike>>["power"],
) => React.ReactNode;
function StrikeRow({
  p,
  ranged = false,
  controls,
}: {
  p: Profile;
  ranged?: boolean;
  controls?: Controls;
}) {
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
      {controls?.(power)}
    </div>
  );
}

export function CompanionStatistics({
  p,
  controls,
}: {
  p: Profile;
  controls?: Controls;
}) {
  const summon = "conditional" in p ? p : undefined;
  const group = summon?.group;
  const critical = summon && criticalEffect(summon);
  const conditional = conditionalStrike(p);
  const c = summon?.conditional;
  const variant = companionVariant(p);
  const aura = c?.destructiveAura;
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
          <span>{movement(p)}</span>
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
            <StrikeRow controls={controls} p={p} />
            {summon?.farStrike && (
              <StrikeRow controls={controls} p={p} ranged />
            )}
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
            {"commandWithMarkPrey" in p && p.commandWithMarkPrey && (
              <>. {dualPredatorsCommand}</>
            )}
          </div>
        )}
        {"manaCost" in p && (
          <div>Empower · {p.manaCost} mana · Focus until scene ends</div>
        )}
        {"undeadOvercome" in p && p.undeadOvercome && (
          <div>{greaterFamiliarRule(p)}</div>
        )}
        {aura && (
          <div>
            <b>Destructive Aura</b> · {auraZone} ({aura.damage}{" "}
            {aura.damageType} damage). {auraEnd}
          </div>
        )}
        {c?.destructiveAuraPending && (
          <div>
            <b>Destructive Aura</b> · Choose a damage type in the Hero Editor.
          </div>
        )}
        {summon?.doubleConjuring && (
          <div>
            <b>Double Conjuring</b> · {jointCommand}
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

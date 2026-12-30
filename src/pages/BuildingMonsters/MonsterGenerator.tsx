import { useState, type ReactNode } from "react";
import { Swords } from "lucide-react";
import CopyButton from "../../components/CopyButton";
import Dropdown from "../../components/Dropdown";
import { shakenThreshold } from "../../components/Monster/rules";
import ScrollableTable from "../../components/ScrollableTable";
import {
  companionRecoveries,
  monsterStats,
  roleNames,
  threatNames,
  tiers,
  type MonsterStats,
  type Role,
  type Threat,
  type Tier,
} from "../../content/monsterCreation";
import { clipboardContent } from "../../utils/clipboardContent";
import "./index.scss";

const notRecommended = "Not recommended";
const bossActions = [
  [1, "Set the tone with a dramatic opening or summon minions."],
  [3, "Change the battlefield, reposition or bring in reinforcements."],
  [5, "Raise the stakes with a powerful finisher."],
] as const;

export default function MonsterGenerator({
  companion = false,
  renderFeatures,
}: {
  companion?: boolean;
  renderFeatures?: (stats: MonsterStats) => ReactNode;
}) {
  const [tier, setTier] = useState<Tier>(1);
  const [selectedThreat, setThreat] = useState<Threat>("Standard");
  const threat = companion ? "Standard" : selectedThreat;
  const [role, setRole] = useState<Role>("Bruiser");
  const [name, setName] = useState("");
  const stats = monsterStats(tier, threat, role);
  const minion = threat === "Minion";
  const boss = threat === "Boss";
  const creature = companion ? "Companion" : "Monster";
  const title = name.trim() || creature;
  const Heading = companion ? "h4" : "h3";
  const classification = companion
    ? `Tier ${tier} ${role} Companion`
    : [`Tier ${tier}`, threat, stats.role].filter(Boolean).join(" ");
  const tip = companion
    ? stats.tip?.replace(/\bheroes\b/g, "enemies")
    : stats.tip;
  const numbers = [
    ["HP", stats.hp],
    ["Shaken", shakenThreshold(stats.hp)],
    ["Guard", stats.guard],
    ["Spirit", stats.spirit],
    ["PB", "+" + stats.pb],
    ...(companion ? [["Recoveries", companionRecoveries[role]]] : []),
    ["Major features", stats.features],
  ] as const;
  const defense = `If Spirit is primary, use Guard ${stats.alternateGuard} and Spirit ${stats.alternateSpirit}.`;
  const damageNotes = [
    minion
      ? "Melee and ranged strikes deal the same damage. Minions usually skip recharge and multi-target abilities."
      : "Use at-will damage for strikes. Optional ranged strikes usually reach 3 zones.",
    !minion &&
      "You can halve damage for maneuvers and reactions, rounding down.",
    boss &&
      `The table includes +${stats.pb} damage for bosses. Automatic damage gets +${tier} instead.`,
  ]
    .filter(Boolean)
    .join(" ");
  const automatic = (
    <>
      <strong>Automatic damage:</strong> {stats.automatic ?? notRecommended}.{" "}
      {stats.automatic === undefined
        ? "Usually avoid dangerous zones and ongoing damage. A minion that explodes on death is one possible exception."
        : "Use this amount for dangerous zones and ongoing damage."}
    </>
  );
  const reminders = [
    minion &&
      "Minions of one type share a turn. Each takes an action or a maneuver. Any nonlethal damage makes a minion shaken regardless of HP. Any damage while shaken kills it.",
    threat === "Minor" &&
      `Two minor monsters share a turn. The listed damage includes the tier reduction of ${tier}.`,
    (boss || threat === "Major") &&
      "Take two turns per round, never consecutively. Deal half damage on a failed attack roll.",
    boss &&
      `Boss resilience lets you take ${2 * stats.pb} direct damage at the end of your turn to end one effect on you.`,
  ]
    .filter(Boolean)
    .join(" ");
  const bossNotes = boss && (
    <>
      <div>
        Boss actions are separate from major features. Use them at the start of
        each listed round, outside normal turns. Aim for the scope and damage of
        a recharge ability.
      </div>
      {bossActions.map(([round, guidance]) => (
        <div key={round}>
          <strong>Round {round}:</strong> {guidance}
        </div>
      ))}
    </>
  );
  function copyStatistics() {
    return clipboardContent(
      <>
        <h2>{title}</h2>
        <div>
          <em>{classification}</em>
        </div>
        <div>
          {numbers.map(([label, value], i) => (
            <span key={label}>
              {i > 0 && " · "}
              <strong>{label}:</strong> {value}
            </span>
          ))}
        </div>
        <div>{defense}</div>
        <h3>Action Damage</h3>
        {stats.attacks.map(({ name, atWill, recharge }) => (
          <div key={name}>
            <strong>{name}:</strong> {atWill ?? notRecommended} at-will
            {recharge !== undefined && `, ${recharge} recharge`}
          </div>
        ))}
        <div>{damageNotes}</div>
        <div>{automatic}</div>
        {reminders && <h3>Threat Rules</h3>}
        {reminders && <div>{reminders}</div>}
        {boss && <h3>Boss Actions</h3>}
        {bossNotes}
      </>,
    );
  }

  return (
    <section
      className="monster-generator"
      data-companion={companion || undefined}
      aria-label={`${creature} Stat Generator`}
    >
      <Heading>
        <Swords size={19} aria-hidden />
        {companion ? classification : "Monster Stat Generator"}
      </Heading>
      <div className="generator-inputs">
        <Dropdown
          type="tier"
          label="Tier"
          startLabel="1"
          selected={String(tier)}
          items={tiers.map((t) => ({
            label: String(t),
            onClick: () => setTier(t),
          }))}
        />
        {!companion && (
          <Dropdown
            type="threat"
            label="Threat"
            startLabel="Standard"
            selected={threat}
            items={threatNames.map((t) => ({
              label: t,
              onClick: () => setThreat(t),
            }))}
          />
        )}
        <Dropdown
          type="role"
          label="Role"
          startLabel="Bruiser"
          disabled={minion}
          selected={stats.role ?? "None"}
          items={roleNames.map((r) => ({
            label: r,
            onClick: () => setRole(r),
          }))}
        />
      </div>
      <dl aria-live="polite" className="generator-stats">
        {numbers.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="generator-note">{defense}</p>
      <ScrollableTable
        className="generator-damage"
        label="Recommended action damage"
      >
        <thead>
          <tr>
            <th>Action damage</th>
            <th>At-will</th>
            {!minion && <th>Recharge</th>}
          </tr>
        </thead>
        <tbody>
          {stats.attacks.map(({ name, atWill, recharge }) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{atWill ?? notRecommended}</td>
              {recharge !== undefined && <td>{recharge}</td>}
            </tr>
          ))}
        </tbody>
      </ScrollableTable>
      <p className="generator-note">{damageNotes}</p>
      <p className="generator-note">{automatic}</p>
      <div className="generator-tips">
        {tip && <p>{tip}</p>}
        {!companion && stats.role === "Disabler" && (
          <p>
            Ordinary conditions on special attacks are part of the Disabler
            role. They don’t count toward the major feature allowance.
          </p>
        )}
        {reminders && <p>{reminders}</p>}
        {boss && (
          <div className="generator-boss">
            <h4>Boss Actions</h4>
            {bossNotes}
          </div>
        )}
      </div>
      {renderFeatures?.(stats)}
      <div className="generator-copy">
        <label className="field-label">
          {creature} Name (optional)
          <input
            type="text"
            className="field-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name for copied statistics"
          />
        </label>
        <CopyButton
          key={classification + title}
          label={companion ? "Copy Statblock" : "Copy Statistics"}
          name={title}
          content={copyStatistics}
        />
      </div>
    </section>
  );
}

import { type JSX, type ReactNode } from "react";
import { Sword, BowArrow } from "lucide-react";
import { StatBlock, Stat } from "./StatBlock";
interface MonsterProps
  extends Omit<React.ComponentProps<typeof StatBlock>, "children"> {
  summons?: boolean;
  accordion?: boolean;
  mount?: boolean;
  hp?: ReactNode;
  evn?: ReactNode;
  mgt?: string;
  res?: ReactNode;
  pb?: ReactNode;
  vision?: string;
  type?: string;
  speeds?: string | JSX.Element;
  resistances?: string;
  weaknesses?: string;
  role?: string;
  tier?: string;
  threat?: string;
  basicMelee?: string;
  basicRanged?: string;
}

function Monster({
  hp,
  evn,
  res,
  pb,
  summons,
  mount,
  tier,
  role,
  threat,
  type,
  resistances,
  weaknesses,
  vision,
  speeds,
  basicMelee,
  basicRanged,
  ...block
}: MonsterProps) {
  const shaken =
    !summons &&
    (typeof hp === "number" || typeof hp === "string") &&
    Number.isFinite(+hp)
      ? Math.floor(+hp / 2)
      : null;
  return (
    <StatBlock
      {...block}
      classification={
        summons || mount
          ? undefined
          : [tier && `Tier ${tier}`, threat !== "Standard" && threat, role]
              .filter(Boolean)
              .join(" ")
      }
    >
      {type && <p className="stat-type">{type}</p>}
      <dl className="stat-grid">
        <Stat label="HP">
          {shaken === null ? (
            hp
          ) : (
            <>
              {hp} ({shaken})
            </>
          )}
        </Stat>
        <Stat label="Guard">{evn}</Stat>
        <Stat label="Spirit">{res}</Stat>
        {pb != null && <Stat label="PB">+{pb}</Stat>}
      </dl>
      {basicMelee && (
        <p>
          <Sword size={16} role="img" aria-label="Melee Strike" />{" "}
          <b aria-hidden="true">Melee:</b> {basicMelee}
        </p>
      )}
      {basicRanged && (
        <p>
          <BowArrow size={16} role="img" aria-label="Ranged Strike" />{" "}
          <b aria-hidden="true">Ranged:</b> {basicRanged}
        </p>
      )}
      {resistances && weaknesses && (
        <p>
          <b>Resistances</b> {resistances}; <b>Weaknesses</b> {weaknesses}
        </p>
      )}
      {resistances && !weaknesses && (
        <p>
          <b>Resistances</b> {resistances}
        </p>
      )}
      {!resistances && weaknesses && (
        <p>
          <b>Weaknesses</b> {weaknesses}
        </p>
      )}
      {(vision || speeds) && (
        <p>
          {speeds && (
            <span>
              <b>Speeds</b> {speeds}
              {vision && ";"}
            </span>
          )}{" "}
          {vision && (
            <span>
              <b>Vision</b> {vision}
            </span>
          )}
        </p>
      )}
    </StatBlock>
  );
}
export default Monster;

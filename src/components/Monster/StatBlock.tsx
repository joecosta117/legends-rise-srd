import "./index.scss";
import React, { type JSX, type ReactNode } from "react";
import {
  Sword,
  CircleDot,
  Swords,
  Zap,
  CircleDashed,
  CornerUpLeft,
  Crown,
} from "lucide-react";
import { Link } from "react-router-dom";
import misfortune from "../../assets/misfortune-icon-v2.png";
import fortune from "../../assets/fortune-icon-v2.png";
interface Abilities {
  basic?: boolean;
  requirement?: string;
  name: string;
  keywords?: string;
  defense?: string;
  target?: string | JSX.Element;
  duration?: string;
  damage?: string;
  critical?: string | JSX.Element;
  success?: string | JSX.Element;
  partial?: string | JSX.Element;
  failure?: string | JSX.Element;
  effect?: string | JSX.Element;
  frequency?: string;
  trigger?: string | JSX.Element;
  partialOrLower?: string;
  round?: string;
}

interface Traits {
  name: string;
  description: string | JSX.Element;
}

const transformEffect = (effect: string) => {
  const fortuneRegex = /(\+?\d*)\s*(fortune)/gi;
  const misfortuneRegex = /(\+?\d*)\s*(misfortune)/gi;

  return effect.split(" ").map((word, index, array) => {
    if (misfortuneRegex.test(word)) {
      return (
        <span key={index}>
          <img className="icon" src={misfortune} alt="misfortune icon" />{" "}
        </span>
      );
    } else if (fortuneRegex.test(word)) {
      return (
        <span key={index}>
          <img className="icon" src={fortune} alt="fortune icon" />{" "}
        </span>
      );
    } else if (
      array[index + 1] === "fortune" ||
      array[index + 1] === "misfortune"
    ) {
      return (
        <span key={index}>
          <b>{word}</b>{" "}
        </span>
      );
    } else {
      return <span key={index}>{word} </span>;
    }
  });
};

interface BlockProps {
  id?: string;
  name: string;
  classification?: string;
  embedded?: boolean;
  children: ReactNode;
  traits?: Traits[];
  actions?: Abilities[];
  maneuvers?: Abilities[];
  freeActions?: Abilities[];
  reactions?: Abilities[];
  bossActions?: Abilities[];
}
export function Stat({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  if (children == null || children === "") return null;
  return (
    <div data-stat={label}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
const renderText = (text: ReactNode) =>
  typeof text === "string" ? transformEffect(text) : text;

function Ability({ item: a }: { item: Abilities }) {
  return (
    <div className="stat-ability">
      <p>
        {a.basic && <Sword size={16} aria-label="Melee Strike" />}
        <b>
          {a.round && <span className="stat-round">Round {a.round}: </span>}
          {a.name}
        </b>{" "}
        <span className="power-card__meta">
          {a.keywords && (
            <Link
              className="internal-link power-keywords"
              to="/abilities-and-keywords#keywords"
            >
              (
              {a.keywords.split(/(\brecharge\b)/i).map((word, i) =>
                i % 2 ? (
                  <span
                    key={i}
                    className="power-frequency"
                    data-frequency="recharge"
                  >
                    {word}
                  </span>
                ) : (
                  word
                ),
              )}
              )
            </Link>
          )}
          {a.frequency && (
            <span
              className="power-frequency"
              data-frequency={a.frequency.toLowerCase()}
            >
              {a.frequency}
            </span>
          )}
        </span>
      </p>
      {a.trigger && (
        <p>
          <b>Trigger:</b> {renderText(a.trigger)}
        </p>
      )}
      {a.requirement && (
        <p>
          <b>Requirement:</b> {a.requirement}
        </p>
      )}
      {a.target && (
        <p>
          <b>Target:</b> {a.target}
        </p>
      )}
      {a.duration && (
        <p>
          <b>Duration:</b> {a.duration}
        </p>
      )}
      {a.defense && (
        <p>
          <b>Attack vs {a.defense}</b>
          {a.damage && `: ${a.damage}`}
        </p>
      )}
      {a.critical && (
        <p>
          <b className="stat-critical">• Critical:</b> {renderText(a.critical)}
        </p>
      )}
      {a.success && (
        <p>
          <b className="stat-success">• Success:</b> {renderText(a.success)}
        </p>
      )}
      {a.partial && (
        <p>
          <b className="stat-failure">• Failure:</b> {renderText(a.partial)}
        </p>
      )}
      {a.partialOrLower && (
        <p>
          <b>• Partial or Lower:</b> {a.partialOrLower}
        </p>
      )}
      {a.failure && (
        <p>
          <b className="stat-failure">• Failure:</b> {renderText(a.failure)}
        </p>
      )}
      {a.effect && (
        <p>
          <b>Effect:</b> {renderText(a.effect)}
        </p>
      )}
    </div>
  );
}
export function StatBlock({
  id,
  name,
  classification,
  embedded,
  children,
  traits,
  actions,
  maneuvers,
  freeActions,
  reactions,
  bossActions,
}: BlockProps) {
  const groups = [
    ["Action", Swords, actions],
    ["Maneuver", Zap, maneuvers],
    ["Free Action", CircleDashed, freeActions],
    ["Reaction", CornerUpLeft, reactions],
    ["Boss Action", Crown, bossActions],
  ] as const;
  return (
    <div
      className="monster power-frame power-card"
      id={id}
      data-name={name}
      data-embedded={embedded}
    >
      {!embedded && (
        <h3>
          <span>{name}</span>
          {classification && <span>{classification}</span>}
        </h3>
      )}
      <div className="monster-content">
        {children}
        {!!traits?.length && (
          <>
            <h4 className="power-frame">
              <CircleDot size={16} aria-hidden />
              Traits
            </h4>
            {traits.map((t, i) => (
              <p key={i}>
                <b>{t.name}:</b> {renderText(t.description)}
              </p>
            ))}
          </>
        )}
        {groups.map(([type, Icon, items]) =>
          items?.length ? (
            <React.Fragment key={type}>
              <h4 className="power-frame" data-type={type}>
                <Icon size={16} aria-hidden />
                {type}s
              </h4>
              {type === "Boss Action" && (
                <p>
                  Boss actions are unique abilities the boss uses in order at
                  the start of round 1, 3, and 5 in combat.
                </p>
              )}
              {items.map((item, i) => (
                <Ability key={i} item={item} />
              ))}
            </React.Fragment>
          ) : null,
        )}
      </div>
    </div>
  );
}

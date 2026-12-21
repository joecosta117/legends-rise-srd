import { useContentTarget } from "../../utils/contentTarget";
import "./index.scss";
import "./card.scss";
import { AbilityHeader } from "./AbilityHeader";
import { Flame } from "lucide-react";
import { JSX } from "react";
import misfortune from "../../assets/misfortune-icon-v2.png";
import fortune from "../../assets/fortune-icon-v2.png";
import { Link } from "react-router-dom";

interface AbilityCardProps {
  name?: string;
  /** The card title serves as the feature's level-three heading. */
  featureHeading?: true | 5;
  actType?: string;
  accordion?: boolean;
  custom?: boolean;
  descriptor: string;
  frequency?: string;
  keywords?: string;
  mana?: string;
  duration?: string | JSX.Element;
  trigger?: string | JSX.Element;
  target?: string | JSX.Element;
  damage?: string | JSX.Element;
  defense?: string;
  critical?: string | JSX.Element;
  success?: string | JSX.Element;
  partial?: string | JSX.Element;
  partialOrLower?: string;
  failure?: string | JSX.Element;
  cast?: string;
  effect?: string | JSX.Element;
  requirement?: string | JSX.Element;
  effectTiers?: boolean;
}

function AbilityCard({
  name,
  featureHeading,
  effectTiers,
  partialOrLower,
  cast,
  accordion,
  custom,
  actType,
  descriptor,
  frequency,
  keywords,
  mana,
  duration,
  trigger,
  target,
  damage,
  defense,
  critical,
  success,
  partial,
  failure,
  effect,
  requirement,
}: AbilityCardProps) {
  const destination = useContentTarget(accordion ? undefined : name);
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

  const terms =
    keywords
      ?.split(",")
      .map((term) => term.trim())
      .filter(Boolean) ?? [];
  const isEscalation = (term: string) => term.toLowerCase() === "escalation";
  const escalation = terms.some(isEscalation);
  const ordinary = escalation
    ? terms.filter((term) => !isEscalation(term)).join(", ")
    : keywords;
  const frequencyKind = frequency
    ?.trim()
    .toLowerCase()
    .match(/^(at-will|encounter|spell|recharge)\b/)?.[1];

  const formatted = (value: string | JSX.Element) =>
    typeof value === "string" ? transformEffect(value) : value;

  function outcome(label: string, value?: string | JSX.Element) {
    if (!value) return null;
    return (
      <div>
        <b data-outcome={label}>{label}:</b> {formatted(value)}
      </div>
    );
  }

  const outcomes = (
    <>
      {cast && <b>Ritual Skill Roll</b>}
      {outcome("Critical", critical)}
      {outcome("Success", success)}
      {outcome(cast ? "Partial Success" : "Failure", partial)}
      {/* Keep the saved field and published outcome labels compatible. */}
      {!cast &&
        outcome(
          custom ? "Partial Success" : "Partial or Lower",
          partialOrLower,
        )}
      {outcome("Failure", failure)}
    </>
  );

  const metadata = (frequency || ordinary) && (
    <div className="power-card__meta">
      {frequency && (
        <Link
          className="internal-link power-frequency"
          data-frequency={frequencyKind}
          to="/abilities-and-keywords#frequency"
        >
          {frequency}
        </Link>
      )}
      {ordinary && (
        <Link
          className="internal-link power-keywords"
          to="/abilities-and-keywords#keywords"
        >
          {ordinary}
        </Link>
      )}
    </div>
  );

  return (
    <div
      id={destination?.path}
      className={accordion ? "power-card" : "power-frame power-card"}
      data-type={actType}
      data-is-accordion={accordion}
    >
      {!accordion && (
        <AbilityHeader
          name={name}
          actType={actType}
          featureHeading={featureHeading}
        />
      )}
      <div className="power-card__body">
        {metadata}
        <p className="power-card__descriptor">{descriptor}</p>
        {cast && (
          <div>
            <b>Cast:</b> {cast}
          </div>
        )}
        {requirement && (
          <div>
            <b>Requirement:</b> {formatted(requirement)}
          </div>
        )}
        {trigger && (
          <div>
            <b>Trigger:</b> {trigger}
          </div>
        )}
        {target && (
          <div>
            <b>Target:</b> {target}
          </div>
        )}
        {mana && (
          <div>
            <b>Mana Cost:</b> {mana}
          </div>
        )}
        {duration && (
          <div>
            <b>Duration:</b> {duration}
          </div>
        )}
        {defense && (
          <div>
            <b>
              Attack vs {defense}
              {damage && ":"}
            </b>
            {damage && <> {formatted(damage)}</>}
          </div>
        )}
        {!cast && !effectTiers && outcomes}
        {effect && (
          <div>
            <b>Effect:</b> {formatted(effect)}
          </div>
        )}
        {(cast || effectTiers) && outcomes}
        {escalation && (
          <div className="power-card__footer">
            <Link
              className="internal-link"
              to="/abilities-and-keywords#keywords"
            >
              <Flame size={16} aria-hidden="true" />
              Escalation · Round 3+
            </Link>
            <div>Treat the attack roll result as one result higher.</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AbilityCard;

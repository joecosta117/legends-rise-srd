import CopyAbility from "./CopyAbility";
import { cardRules } from "./rules";
import { escalationRule, cardKeywords } from "./fields";
import { useContentTarget } from "../../utils/contentTarget";
import "./index.scss";
import "./card.scss";
import { AbilityHeader } from "./AbilityHeader";
import { Flame } from "lucide-react";
import { JSX } from "react";
import { Link } from "react-router-dom";

interface AbilityCardProps {
  name?: string;
  /** The card title serves as the feature's level-three heading. */
  featureHeading?: true | 5;
  actType?: string;
  accordion?: boolean;
  custom?: boolean;
  supplement?: JSX.Element;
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
  actType,
  featureHeading,
  accordion,
  custom,
  supplement,
  ...card
}: AbilityCardProps) {
  const { frequency, keywords, descriptor } = card;
  const destination = useContentTarget(accordion ? undefined : name);
  const { ordinary, escalation } = cardKeywords(keywords);
  const frequencyKind = frequency
    ?.trim()
    .toLowerCase()
    .match(/^(at-will|encounter|spell|recharge)\b/)?.[1];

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
    <>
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
        <div className="power-card__body" data-custom={custom}>
          {metadata}
          {descriptor?.trim() && (
            <p className="power-card__descriptor">{descriptor}</p>
          )}
          {cardRules(card, custom)}
          {escalation && (
            <div className="power-card__footer">
              <Link
                className="internal-link"
                to="/abilities-and-keywords#keywords"
              >
                <Flame size={16} aria-hidden="true" />
                Escalation · Round 3+
              </Link>
              <div>{escalationRule}</div>
            </div>
          )}
          <CopyAbility
            name={name}
            actType={actType}
            accordion={accordion}
            card={card}
            custom={custom}
            supplement={supplement}
          />
        </div>
      </div>
      {supplement}
    </>
  );
}

export default AbilityCard;

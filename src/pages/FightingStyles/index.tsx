import { archery } from "../../content/styles/archery";
import { bastion } from "../../content/styles/bastion";
import { brawling } from "../../content/styles/brawling";
import { dueling } from "../../content/styles/dueling";
import { dirty } from "../../content/styles/dirty";
import { greatWeapon } from "../../content/styles/great-weapon";
import { lurking } from "../../content/styles/lurking";
import { medic } from "../../content/styles/medic";
import { protective } from "../../content/styles/protective";
import { skirmish } from "../../content/styles/skirmish";
import { throwing } from "../../content/styles/throwing";
import { twoWeapons } from "../../content/styles/two-weapons";
import {
  collectionId,
  useCollectionTarget,
} from "../../utils/useCollectionTarget";
import "./index.scss";
import { type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { AbilityTalent } from "../../components/Accordion/AbilityTalent";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
const styles = [
  archery,
  bastion,
  brawling,
  dueling,
  dirty,
  greatWeapon,
  lurking,
  medic,
  protective,
  skirmish,
  throwing,
  twoWeapons,
];

function FightingStyle({
  target,
  title,
  children,
}: {
  target: string;
  title: string;
  children: ReactNode;
}) {
  const id = collectionId(title);

  return (
    <div className="fighting-style">
      <PowerAccordion
        variant="style"
        stacked
        title={title}
        id={id}
        target={target}
        content={<div className="choice-body">{children}</div>}
      />
    </div>
  );
}

function FightingStyles() {
  const { key } = useLocation();
  const target = useCollectionTarget();
  return (
    <div key={key + target} className="fighting-styles">
      <div className="fighting-styles-content">
        <h1 id="rules">Fighting Styles</h1>
        <p>
          Those trained in the art of fighting are masters at using their
          weapons in deadly ways. Weapon focused classes can learn fighting
          styles, and then learn techniques from their chosen styles. Techniques
          give martial classes powerful weapon abilities much like how
          spellcasters have access to wondrous magic.
        </p>

        <p>
          When you learn a fighting style, you also learn a technique from that
          style. You can only learn techniques from fighting styles you have
          already learned.
        </p>

        {styles.map((style) => (
          <FightingStyle key={style.id} target={target} title={style.name}>
            <p>{style.description}</p>
            <div className="techniques">
              {style.techniques.map(({ id, card }) => (
                <AbilityTalent key={id} {...card} />
              ))}
            </div>
          </FightingStyle>
        ))}
      </div>
    </div>
  );
}

export default FightingStyles;

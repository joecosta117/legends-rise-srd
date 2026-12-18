import {
  collectionId,
  useCollectionTarget,
} from "../../utils/useCollectionTarget";
import "./index.scss";
import { type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { AbilityTalent } from "../../components/Accordion/AbilityTalent";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import Modifier from "../../components/Modifier";
import ToolTip from "../../components/ToolTip";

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

        <FightingStyle target={target} title="Archery">
          <p>You excel at shooting ranged weapons.</p>
          <div className="techniques">
            <AbilityTalent
              name="Assisting Shot"
              actType="Action"
              descriptor="You fire a shot aimed to distract your foe as well as hurt them."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a ranged weapon. On a success or higher, the next{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  against the target gains <Modifier type="f" count="1" /> until
                  the end of your next turn.
                </span>
              }
            />
            <AbilityTalent
              name="Hail of Arrows"
              actType="Action"
              descriptor="You unleash a volley at a cluster of enemies."
              target="1d4 enemies within 1 zone"
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  each target with a ranged weapon, but treat each{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  as one roll result lower.
                </span>
              }
            />
            <AbilityTalent
              name="Interrupt Shot"
              actType="Reaction"
              descriptor="You fire an arrow at a fleeing target."
              frequency="At-will"
              trigger={
                <span>
                  You see a creature within 1 zone{" "}
                  <Link className="internal-link" to="/combat-abilities#move">
                    move
                  </Link>
                </span>
              }
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a ranged weapon at <Modifier type="mf" count="1" />
                </span>
              }
            />
            <AbilityTalent
              name="Pinning Shot"
              actType="Action"
              descriptor="You shoot for a foe’s leg in hopes of slowing them down."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a ranged weapon, on a success or higher, the target's
                  speed is halved (next turn ends)
                </span>
              }
            />
            <AbilityTalent
              name="Retreating Shot"
              actType="Action"
              descriptor="As you run away, you fire a quick shot."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#move">
                    Move
                  </Link>{" "}
                  then{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>{" "}
                  with a ranged weapon
                </span>
              }
            />
          </div>
        </FightingStyle>
        <FightingStyle target={target} title="Bastion">
          <p>You have mastered using armor to best defend yourself.</p>
          <div className="techniques">
            <AbilityTalent
              name="Fortify"
              actType="Maneuver"
              descriptor="You steel yourself against danger."
              requirement="You’re wearing heavy armor"
              frequency="At-will"
              effect={
                <span>
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    Attack rolls
                  </Link>{" "}
                  against you take <Modifier type="mf" count="1" /> (next turn
                  ends).
                </span>
              }
            />
            <AbilityTalent
              name="Guard Attack"
              actType="Action"
              descriptor="You attack while brandishing your weapon or shield to also guard yourself."
              requirement="You’re wearing heavy armor"
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a melee weapon, and on a success or higher,{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack rolls
                  </Link>{" "}
                  against you take <Modifier type="mf" count="1" /> (next turn
                  ends).
                </span>
              }
            />
            <AbilityTalent
              name="Juggernaut's Charge"
              actType="Action"
              descriptor="You rush forward with such force that you knock your foe off their feet."
              requirement="You’re wearing heavy armor"
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#charge">
                    charge
                  </Link>{" "}
                  to{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>
                  , and on a success or higher, the target is knocked{" "}
                  <Link className="internal-link" to="/conditions#prone">
                    prone
                  </Link>
                </span>
              }
            />
            <AbilityTalent
              name="Resilient Attack"
              actType="Action"
              descriptor="You fight through debilitations as you attack."
              requirement="You’re wearing heavy armor"
              frequency="At-will"
              effect={
                <span>
                  Make an{" "}
                  <Link className="internal-link" to="/rules/combat#overcome">
                    overcome roll
                  </Link>{" "}
                  against an effect or end an effect with a duration of (next
                  turn ends), then{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>
                  .
                </span>
              }
            />
            <AbilityTalent
              name="Withstand"
              actType="Reaction"
              descriptor="You bolster your body’s might to overcome incoming harm."
              requirement="You’re wearing heavy armor"
              frequency="At-will"
              trigger={
                <span>
                  You see an{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  made against your Guard
                </span>
              }
              effect="Triggering attack roll against only you takes +1 misfortune"
            />
          </div>
        </FightingStyle>
        <FightingStyle target={target} title="Brawling">
          <p>You are deadly without weapons.</p>
          <div className="techniques">
            <AbilityTalent
              name="Dizzying Slam"
              actType="Action"
              descriptor="You knock your foe so hard, they become dizzy."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a natural melee weapon, and on a success or higher, the
                  target is{" "}
                  <Link className="internal-link" to="/conditions#hindered">
                    hindered
                  </Link>{" "}
                  (next turn ends)
                </span>
              }
            />
            <AbilityTalent
              name="Grappling Attack"
              actType="Action"
              descriptor="You punch your foe and grab them."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a natural melee weapon, and on a success or higher, the
                  target is{" "}
                  <Link className="internal-link" to="/conditions#seized">
                    seized
                  </Link>{" "}
                  (overcome ends)
                </span>
              }
            />
            <AbilityTalent
              name="Interrupt Grab"
              actType="Reaction"
              descriptor="You grab someone as they try to flee."
              target="triggering creature"
              keywords="Melee"
              trigger={
                <span>
                  You see an{" "}
                  <Link className="internal-link" to="/rules/combat#engaged">
                    engaged
                  </Link>{" "}
                  creature{" "}
                  <Link className="internal-link" to="/combat-abilities#move">
                    move
                  </Link>
                  , or use a magical or range ability
                </span>
              }
              frequency="At-will"
              defense="Guard"
              critical="Same as success, and 1 physical damage per your tier"
              success={
                <span>
                  <Link className="internal-link" to="/conditions#seized">
                    seized
                  </Link>{" "}
                  until you let go
                </span>
              }
            />
            <AbilityTalent
              name="Shoving Kick"
              actType="Action"
              descriptor="You kick a foe hard enough to send them flying."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a natural melee weapon, and on a success or higher, the
                  target is shoved within their zone
                </span>
              }
            />
            <AbilityTalent
              name="Sweeping Knockdown"
              actType="Maneuver"
              descriptor="As you grab your enemy, you shove them to the ground."
              frequency="At-will"
              keywords="Melee"
              target={
                <span>
                  1{" "}
                  <Link className="internal-link" to="/rules/combat#engaged">
                    engaged
                  </Link>{" "}
                  creature
                </span>
              }
              defense="Guard"
              success={
                <span>
                  target is{" "}
                  <Link className="internal-link" to="/conditions#seized">
                    seized
                  </Link>{" "}
                  until you let go, and also falls{" "}
                  <Link className="internal-link" to="/conditions#prone">
                    prone
                  </Link>
                </span>
              }
            />
          </div>
        </FightingStyle>
        <FightingStyle target={target} title="Dueling">
          <p>You focus on a single weapon, and wielding it with bravado.</p>
          <div className="techniques">
            <AbilityTalent
              name="Biting Challenge"
              actType="Maneuver"
              descriptor="With a mocking taunt, you enrage a foe enough to lose their composure."
              requirement="You’re wielding a standard melee weapon and your other hand is empty"
              frequency="At-will"
              effect={
                <span>
                  <Link
                    className="internal-link"
                    to="/combat-abilities#disrupt"
                  >
                    Disrupt
                  </Link>{" "}
                  and on a success or higher, the target is also{" "}
                  <Link className="internal-link" to="/conditions#taunted">
                    taunted
                  </Link>{" "}
                  by you while hindered from disrupt.
                </span>
              }
            />
            <AbilityTalent
              name="Bravado Charge"
              actType="Action"
              descriptor="You courageously dash across the battlefield to catch a foe off guard."
              requirement="You’re wielding a standard melee weapon and your other hand is empty"
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#charge">
                    Charge
                  </Link>{" "}
                  and on a success or higher, the target is{" "}
                  <Link className="internal-link" to="/conditions#vulnerable">
                    vulnerable
                  </Link>{" "}
                  (next turn ends)
                </span>
              }
            />
            <AbilityTalent
              name="Disarming Attack"
              actType="Action"
              descriptor="You attack with the aim to disarm your foe of their weapon."
              requirement="You’re wielding a standard melee weapon and your other hand is empty"
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  and on a success or higher, choose an item for the target to
                  drop
                </span>
              }
            />
            <AbilityTalent
              name="Disarming Interrupt"
              actType="Reaction"
              descriptor="After you see an enemy prepare a devastating attack, you disarm them to prevent future harm."
              requirement="You’re wielding a standard melee weapon and your other hand is empty"
              frequency="At-will"
              trigger={
                <span>
                  You see an{" "}
                  <Link className="internal-link" to="/rules/combat#engaged">
                    engaged
                  </Link>{" "}
                  creature use a magical or range ability
                </span>
              }
              keywords="Melee"
              defense="Guard"
              target="triggering creature"
              critical="Same as success, and 1 physical damage per your tier"
              success={<span>target drops an item of your choice</span>}
            />
            <AbilityTalent
              name="Dueling Parry"
              actType="Reaction"
              descriptor="As your foe attacks you, you bring up your sole weapon to expertly block."
              requirement="You’re wielding a standard melee weapon and your other hand is empty"
              frequency="At-will"
              trigger={
                <span>
                  You see an{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  made against your Guard
                </span>
              }
              effect="Triggering attack roll against only you takes +1 misfortune"
            />
          </div>
        </FightingStyle>
        <FightingStyle target={target} title="Dirty">
          <p>You use cheap tricks to catch enemies off guard.</p>
          <div className="techniques">
            <AbilityTalent
              name="Crippling Attack"
              actType="Action"
              descriptor="Your attack aims to debilitate your foe as much as hurt them."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  and on a success or higher, the target is{" "}
                  <Link className="internal-link" to="/conditions#hindered">
                    hindered
                  </Link>{" "}
                  (next turn ends)
                </span>
              }
            />
            <AbilityTalent
              name="Dirty Escape"
              actType="Maneuver"
              descriptor="With a disarming word or quick distraction, you throw your enemy off before darting away."
              frequency="At-will"
              effect={
                <span>
                  <Link
                    className="internal-link"
                    to="/combat-abilities#disrupt"
                  >
                    Disrupt
                  </Link>{" "}
                  then{" "}
                  <Link className="internal-link" to="/combat-abilities#move">
                    move
                  </Link>
                </span>
              }
            />
            <AbilityTalent
              name="Distracting Attack"
              actType="Action"
              descriptor="Your attack flusters a foe, leaving them open to brutal follow ups."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  and on a success or higher, the target is{" "}
                  <Link className="internal-link" to="/conditions#vulnerable">
                    vulnerable
                  </Link>{" "}
                  (next turn ends)
                </span>
              }
            />
            <AbilityTalent
              name="Interrupt Preservation"
              actType="Reaction"
              descriptor="As you spot a foe attempting to recover, you distract them."
              frequency="At-will"
              trigger={
                <span>
                  You see a creature within 1 zone make an{" "}
                  <Link className="internal-link" to="/rules/combat#overcome">
                    overcome roll
                  </Link>
                </span>
              }
              effect={
                <span>
                  Triggering{" "}
                  <Link className="internal-link" to="/rules/combat#overcome">
                    overcome roll
                  </Link>{" "}
                  takes <Modifier type="mf" count="1" />
                </span>
              }
            />
            <AbilityTalent
              name="Mass Disrupt"
              actType="Action"
              descriptor="With a cunning move you debilitate multiple foes at once."
              target="1d4+1 enemies within your zone"
              frequency="At-will"
              effect={
                <span>
                  <Link
                    className="internal-link"
                    to="/combat-abilities#disrupt"
                  >
                    Disrupt
                  </Link>{" "}
                  each target
                </span>
              }
            />
          </div>
        </FightingStyle>
        <FightingStyle target={target} title="Great Weapon">
          <p>You wield heavier weapons to great devastation.</p>
          <div className="techniques">
            <AbilityTalent
              name="Cleave"
              actType="Action"
              descriptor="You attack multiple foes with a wide sweep of your weapon."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  two creatures with a heavy melee weapon
                </span>
              }
            />
            <AbilityTalent
              name="Ground Slam"
              actType="Action"
              descriptor="You bring your giant weapon crashing into the ground, causing the earth to shake around you."
              requirement="You’re wielding a heavy melee weapon"
              target="1d4+1 enemies within your zone"
              defense="Guard"
              critical="Same as success, and 1 physical damage per your tier"
              success={
                <span>
                  <Link className="internal-link" to="/conditions#prone">
                    prone
                  </Link>
                </span>
              }
              frequency="At-will"
            />
            <AbilityTalent
              name="Interrupt Knockdown"
              actType="Reaction"
              descriptor="You use the weight of your weapon to shove a distracted creature to the ground."
              frequency="At-will"
              trigger={
                <span>
                  You see an{" "}
                  <Link className="internal-link" to="/rules/combat#engaged">
                    engaged
                  </Link>{" "}
                  creature{" "}
                  <Link className="internal-link" to="/combat-abilities#move">
                    move
                  </Link>
                  , or use a magical or range ability
                </span>
              }
              requirement="You're wielding a heavy melee weapon"
              keywords="Melee"
              defense="Guard"
              target="triggering creature"
              critical="Same as success, and 1 physical damage per your tier"
              success={
                <span>
                  <Link className="internal-link" to="/conditions#prone">
                    prone
                  </Link>
                </span>
              }
            />
            <AbilityTalent
              name="Knockdown Attack"
              actType="Action"
              descriptor="You attack with such strength, you push your foe to the ground."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a heavy melee weapon, and on a success or higher, the
                  target is knocked{" "}
                  <Link className="internal-link" to="/conditions#prone">
                    prone
                  </Link>
                </span>
              }
            />
            <AbilityTalent
              name="Lunge Attack"
              actType="Action"
              descriptor="You take a step and swipe widely with your large weapon."
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a heavy melee weapon, but you can target any creature
                  within your zone
                </span>
              }
              frequency="At-will"
            />
          </div>
        </FightingStyle>
        <FightingStyle target={target} title="Lurking">
          <p>You prefer to strike from the shadows.</p>
          <div className="techniques">
            <AbilityTalent
              name="Ambush Attack"
              actType="Action"
              descriptor="You slip into the shadows before attacking."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#hide">
                    Hide
                  </Link>{" "}
                  then{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>
                  , or{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>{" "}
                  then{" "}
                  <Link className="internal-link" to="/combat-abilities#hide">
                    hide
                  </Link>
                </span>
              }
            />
            <AbilityTalent
              name="Backstab"
              actType="Action"
              descriptor="You land a devastating blow from the shadows."
              frequency="At-will"
              requirement="You are hidden"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>
                  , and you deal additional damage equal to your tier.
                </span>
              }
            />
            <AbilityTalent
              name="Blown Cover"
              actType="Reaction"
              descriptor="When your hiding spot is discovered, you flee."
              trigger={
                <span>
                  You become visible after being{" "}
                  <Link className="internal-link" to="/rules/combat#hidden">
                    hidden
                  </Link>
                </span>
              }
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#move">
                    Move
                  </Link>
                </span>
              }
              frequency="At-will"
            />

            <AbilityTalent
              name="Into the Shadows"
              actType="Maneuver"
              descriptor="You dart into the shadows to fade from sight."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#move">
                    Move
                  </Link>{" "}
                  then{" "}
                  <Link className="internal-link" to="/combat-abilities#hide">
                    hide
                  </Link>
                </span>
              }
            />
            <AbilityTalent
              name="Unseen Attack"
              actType="Action"
              descriptor="You attack from the shadows without a trace."
              requirement={
                <span>
                  You are{" "}
                  <Link className="internal-link" to="/rules/combat#hidden">
                    hidden
                  </Link>
                </span>
              }
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>
                  , but you remain hidden
                </span>
              }
            />
          </div>
        </FightingStyle>
        <FightingStyle target={target} title="Medic">
          <p>You focus on patching up allies in the heat of battle.</p>
          <div className="techniques">
            <AbilityTalent
              name="Bedside Manners"
              actType="Maneuver"
              descriptor="You soothe a hurt friend."
              target="1 damaged ally within your zone"
              frequency="At-will"
              effect={
                <span>
                  Ally gains 2{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#temporary-hit-points"
                  >
                    temporary hit points
                  </Link>{" "}
                  per your tier (scene ends)
                </span>
              }
            />
            <AbilityTalent
              name="Doctor's Visit"
              actType="Action"
              keywords="Melee"
              target="1 creature you can touch"
              descriptor="You stride to an ally and help quickly patch up their wounds."
              frequency="At-will"
              effect={
                <span>
                  Target can{" "}
                  <Link className="internal-link" to="/combat-abilities#rally">
                    rally
                  </Link>
                  . You can{" "}
                  <Link className="internal-link" to="/combat-abilities#move">
                    move
                  </Link>{" "}
                  to the target before they rally.
                </span>
              }
            />
            <AbilityTalent
              name="Medical Assistance"
              actType="Reaction"
              descriptor="As an ally pulls themself together, your medical advice improves the process."
              trigger={
                <span>
                  You see an ally within your zone <ToolTip preset="heal" /> or
                  makes an{" "}
                  <Link className="internal-link" to="/rules/combat#overcome">
                    overcome roll
                  </Link>
                </span>
              }
              frequency="At-will"
              effect="If the triggering ally healed, then increase the amount by your proficiency bonus, or if they made an overcome roll, then they gain +1 fortune to that roll."
            />
            <AbilityTalent
              name="Overcome This"
              actType="Maneuver"
              descriptor="With medicinal herbs or encouraging words, you help an ally throw off an affliction."
              frequency="At-will"
              keywords="Melee"
              target="1 creature you can touch"
              effect={
                <span>
                  Target can make an{" "}
                  <Link className="internal-link" to="/rules/combat#overcome">
                    overcome roll
                  </Link>{" "}
                  against an effect or end an effect with a duration of (next
                  turn ends)
                </span>
              }
            />
            <AbilityTalent
              name="Stem the Bleeding"
              actType="Maneuver"
              descriptor="You staunch an ally’s bleeding."
              keywords="Melee"
              frequency="At-will"
              target={
                <span>
                  1{" "}
                  <Link className="internal-link" to="/rules/combat#dying">
                    unconscious
                  </Link>{" "}
                  creature you can touch
                </span>
              }
              effect={
                <span>
                  Target <ToolTip preset="heals" /> equal to your proficiency
                  bonus
                </span>
              }
            />
          </div>
        </FightingStyle>
        <FightingStyle target={target} title="Protective">
          <p>You know how to protect others and yourself.</p>
          <div className="techniques">
            <AbilityTalent
              name="Challenging Attack"
              actType="Action"
              descriptor="You strike with such ferocity that you demand your foe’s attention."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a melee weapon, and on a success or higher, the target is{" "}
                  <Link className="internal-link" to="/conditions#taunted">
                    taunted
                  </Link>{" "}
                  by you (next turn ends)
                </span>
              }
            />
            <AbilityTalent
              name="Come and Get It"
              actType="Action"
              keywords="Range"
              target={
                <span>
                  1 creature{" "}
                  <Link className="internal-link" to="/conditions#taunted">
                    taunted
                  </Link>{" "}
                  by you within 1 zone
                </span>
              }
              descriptor="You taunt a foe forward, then surprise them with a swift attack."
              frequency="At-will"
              effect={
                <span>
                  Target must{" "}
                  <Link className="internal-link" to="/combat-abilities#move">
                    move
                  </Link>{" "}
                  to you, then you{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>{" "}
                  them with a melee weapon
                </span>
              }
            />
            <AbilityTalent
              name="Defender's Sacrifice"
              actType="Reaction"
              descriptor="You rush forward to throw yourself between a foe’s attack and your ally."
              trigger="You see an ally within your zone take damage"
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#move">
                    Move
                  </Link>{" "}
                  next to the ally, and you take the triggering damage instead
                </span>
              }
            />
            <AbilityTalent
              name="Defensive Taunt"
              actType="Maneuver"
              descriptor="As you challenge a foe to battle, you take a defensive stance."
              frequency="At-will"
              target="1 creature within 1 zone"
              effect={
                <span>
                  Target becomes{" "}
                  <Link className="internal-link" to="/conditions#taunted">
                    taunted
                  </Link>{" "}
                  by you, and{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack rolls
                  </Link>{" "}
                  against you take <Modifier type="mf" count="1" /> (both next
                  turn ends).
                </span>
              }
            />
            <AbilityTalent
              name="Punishing Interrupt"
              actType="Reaction"
              frequency="At-will"
              descriptor="As your foe attacks your friend, you retaliate."
              trigger={
                <span>
                  You see an{" "}
                  <Link className="internal-link" to="/rules/combat#engaged">
                    engaged
                  </Link>{" "}
                  creature make an{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  against your ally
                </span>
              }
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  the triggering creature with a melee weapon
                </span>
              }
            />
          </div>
        </FightingStyle>
        <FightingStyle target={target} title="Skirmish">
          <p>You value speed and light weapons.</p>
          <div className="techniques">
            <AbilityTalent
              name="Careful Stride"
              actType="Maneuver"
              descriptor="You dart around the battlefield while avoiding reprisal."
              requirement="You’re wielding a standard melee weapon, thrown ranged weapon, or short ranged weapon"
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#move">
                    Move
                  </Link>{" "}
                  without triggering reactions.
                </span>
              }
            />
            <AbilityTalent
              name="Double Charge"
              actType="Action"
              descriptor="You dash across the battlefield before foes can react."
              requirement="You’re wielding a standard melee weapon, thrown ranged weapon, or short ranged weapon"
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#charge">
                    Charge
                  </Link>
                  , but you{" "}
                  <Link className="internal-link" to="/combat-abilities#move">
                    move
                  </Link>{" "}
                  twice as part of your charge
                </span>
              }
            />

            <AbilityTalent
              name="Knife's Edge"
              actType="Action"
              descriptor="Your light weapon nicks a foe hard enough to make them bleed."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  and on a success or higher, the target takes 1{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#ongoing-damage"
                  >
                    ongoing
                  </Link>{" "}
                  physical damage per your tier
                </span>
              }
              requirement="You’re wielding a standard melee weapon, thrown ranged weapon, or short ranged weapon"
            />
            <AbilityTalent
              name="Nimble Escape"
              actType="Reaction"
              descriptor="As an enemy catches you, you swiftly flee to avoid further harm."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#move">
                    Move
                  </Link>
                </span>
              }
              trigger="You take damage"
              requirement="You’re wielding a standard melee weapon, thrown ranged weapon, or short ranged weapon"
            />
            <AbilityTalent
              name="Quick Traversal"
              actType="Maneuver"
              frequency="At-will"
              descriptor="You stride impossibly fast."
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#move">
                    Move
                  </Link>{" "}
                  twice
                </span>
              }
              requirement="You’re wielding a standard melee weapon, thrown ranged weapon, or short ranged weapon"
            />
          </div>
        </FightingStyle>
        <FightingStyle target={target} title="Throwing">
          <p>You prefer to throw light weapons at foes.</p>
          <div className="techniques">
            <AbilityTalent
              name="Bounce Throw"
              actType="Action"
              descriptor="Your weapon bounces off a wall to hit a covered foe."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a thrown ranged weapon, and you ignore the penalty from{" "}
                  <Link className="internal-link" to="/rules/combat#stealth">
                    cover
                  </Link>
                </span>
              }
            />
            <AbilityTalent
              name="Deflecting Throw"
              actType="Reaction"
              descriptor="You throw a weapon to deflect a foe’s attack."
              requirement="You’re wielding a thrown ranged weapon"
              frequency="At-will"
              trigger={
                <span>
                  You see a creature within 1 zone make an{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  against a creature's Guard
                </span>
              }
              effect="Triggering attack roll against only the attacked creature takes +1 misfortune"
            />
            <AbilityTalent
              name="Far Throw"
              actType="Action"
              descriptor="With steady aim, you throw your weapon at a far away foe."
              frequency="At-will"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a thrown ranged weapon, but your weapon's range increases
                  by +1 zone
                </span>
              }
            />
            <AbilityTalent
              name="Improvised Throw"
              actType="Action"
              descriptor="Pebble, quill, chunk of wood - anything is deadly in your hands when thrown."
              frequency="At-will"
              effect={
                <span>
                  Pick up a small object within reach, then{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>{" "}
                  with it, treating the object as a thrown ranged weapon
                </span>
              }
            />
            <AbilityTalent
              name="Ricochet Throw"
              actType="Action"
              frequency="At-will"
              descriptor="You throw your weapon to return back to you after it slices your enemy."
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with a thrown ranged weapon, and the weapon then returns to
                  your hand
                </span>
              }
            />
          </div>
        </FightingStyle>
        <FightingStyle target={target} title="Two Weapons">
          <p>You prefer to wield two weapons to devastating effect.</p>
          <div className="techniques">
            <AbilityTalent
              name="Dual Attack"
              actType="Action"
              descriptor="As your first weapon slices your foe, you follow up with your second weapon."
              frequency="At-will"
              requirement="You’re wielding a weapon in each hand"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  with each weapon at <Modifier type="mf" count="1" /> against
                  the same target
                </span>
              }
            />
            <AbilityTalent
              name="Offhand Attack"
              actType="Maneuver"
              descriptor="You attempt a lighter followup attack."
              frequency="At-will"
              requirement="You’re wielding a weapon in each hand"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>
                  , but treat the result of your{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  as one roll result lower
                </span>
              }
            />
            <AbilityTalent
              name="Twin Charge"
              actType="Action"
              descriptor="You rush forward then unleash a flurry of attacks with your two weapons."
              frequency="At-will"
              requirement="You’re wielding a weapon in each hand"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#charge">
                    Charge
                  </Link>{" "}
                  to{" "}
                  <Link className="internal-link" to="/combat-abilities#strike">
                    strike
                  </Link>{" "}
                  with each weapon at <Modifier type="mf" count="1" /> against
                  the same target
                </span>
              }
            />
            <AbilityTalent
              name="Twin Flurry"
              actType="Action"
              descriptor="You unleash an onslaught of attacks from your twin weapons at nearby enemies."
              frequency="At-will"
              target={
                <span>
                  1d4+1{" "}
                  <Link className="internal-link" to="/rules/combat#engaged">
                    engaged
                  </Link>{" "}
                  enemies
                </span>
              }
              requirement="You’re wielding a weapon in each hand"
              effect={
                <span>
                  <Link className="internal-link" to="/combat-abilities#strike">
                    Strike
                  </Link>{" "}
                  each target, but treat each{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  as one roll result lower
                </span>
              }
            />
            <AbilityTalent
              name="Twin Parry"
              actType="Reaction"
              trigger={
                <span>
                  You see an{" "}
                  <Link
                    className="internal-link"
                    to="/rules/combat#attack-roll"
                  >
                    attack roll
                  </Link>{" "}
                  made against your Guard
                </span>
              }
              frequency="At-will"
              requirement="You’re wielding a weapon in each hand"
              descriptor="As your foe attacks you, you bring up your dual weapons to deflect."
              effect="Triggering attack roll against only you takes +1 misfortune"
            />
          </div>
        </FightingStyle>
      </div>
    </div>
  );
}

export default FightingStyles;

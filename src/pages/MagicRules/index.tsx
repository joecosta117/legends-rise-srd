import ScrollableTable from "../../components/ScrollableTable";
import "./index.scss";
import Modifier from "../../components/Modifier";
import RulesHeader from "../../components/RulesHeader";
import { Link, useLocation } from "react-router-dom";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import SpellAccordion from "../../components/Accordion/SpellAccordion";
import { ritualSpells } from "../RitualSpells/ritual-spells";
import removeParenthesisPart from "../../utils/removeParenthesisPart";

function MagicRules() {
  const [selectedSpell, setSelectedSpell] = useState("");
  const spellRefs = useRef<{
    [key: string]: HTMLDivElement | null | undefined;
  }>({});

  const { hash } = useLocation();

  useEffect(() => {
    if (hash.startsWith("#ritual-")) {
      const spellName = hash
        .replace("#ritual-", "")
        .replace(/-/g, " ")
        .toLowerCase();

      setSelectedSpell(spellName);
    } else {
      setSelectedSpell("");
    }
  }, [hash]);

  useLayoutEffect(() => {
    if (!selectedSpell) return;

    const timeout = setTimeout(() => {
      spellRefs.current[selectedSpell]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 500);

    return () => clearTimeout(timeout);
  }, [selectedSpell, hash]);

  const isOpen = (name: string) => {
    return selectedSpell === removeParenthesisPart(name).toLowerCase();
  };

  return (
    <div className="general">
      <div className="general-content">
        <RulesHeader />
        <h1>Magic Rules</h1>
        <p>
          Magic allows people to accomplish great but also terrible things. In
          Legends Rise, magic takes three forms:
        </p>
        <ul>
          <li>
            <b>Battle Spells:</b> Structured magical abilities primarily used in
            combat.
          </li>
          <li>
            <b>Freeform Magic:</b> Flexible magic used to overcome challenges
            and interact with the world outside combat.
          </li>
          <li>
            <b>Rituals:</b> Powerful magic that requires prolonged casting to
            accomplish extraordinary feats.
          </li>
        </ul>
        <h2>Table of Contents</h2>
        <ul style={{ marginTop: "0" }}>
          <li>
            <a href="#basics">
              <span>
                <b>Spell Basics</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#battle">
              <span>
                <b>Battle Spells</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#freeform">
              <span>
                <b>Freeform Magic</b>
              </span>
            </a>
          </li>
          <li>
            <a href="#ritual">
              <span>
                <b>Rituals</b>
              </span>
            </a>
          </li>
        </ul>

        <h2 id="basics">Spell Basics</h2>
        <p>
          A spell is a magical effect that can produce a wide range of effects
          from deadly fireballs to healing wounds.
        </p>
        <h3 className="header">Spell Tiers</h3>
        <p>
          Spells vary in power and scope of their effects. Certain spells are
          ranked using <b>spell tiers</b>, with the higher the number, the more
          powerful the spell. Tier 3 spells are the most powerful spells known
          to mortals, while tier 0 are the most basic. Casting a spell usually
          strains the caster, but tier 0 spells require little to no effort to
          cast.
        </p>
        <h4 className="header">Casting Spells at a High Tier</h4>
        <p>
          You can cast a battle spell at a higher spell tier, up to your tier.
          Many spells become more potent when cast at a higher spell tier, such
          as dealing additional damage or affecting more targets.
        </p>
        <h3 className="header">Mana</h3>
        <p>
          <b>Mana</b> represent the resource spellcasters use to cast dangerous
          magic in battle. Casting a high tier battle spells requires an
          incredible amount of mental effort that a mortal can only exert a few
          times in a short time.
        </p>
        <p>
          When you cast a tier 1+ battle spell, you must spend mana equal to the
          spell tier. At the start of each{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , a hero regains all expended mana.
        </p>
        <h3 className="header">Learning Spells</h3>
        <p>
          As a spellcaster grows in power, they can learn more spells. In order
          to learn and cast a spell, the hero’s tier must meet or exceed the
          spell’s tier. For example, a tier 2 hero can learn tier 2 or lower
          spells, but can’t learn or cast tier 3 spells. If you’re learning a
          battle spell, then you also know the spell’s{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          .
        </p>
        <h3 className="header">Casting Spells Rules</h3>
        <p>
          To cast a spell, you must loudly speak an incantation and move your
          hands in a precise pattern. If you cannot speak or cannot perform the
          required gestures, you cannot cast the spell.
        </p>
        <p>
          Instead of moving your hands, you can instead wield an{" "}
          <b>implement</b>. Implements can be anything such as a wand, staff,
          book, prayer beads, weapon, or holy symbol. If you have an implement
          in one of your hands you can cast spells as long as you can also
          speak. You can only use an implement if you have spent 10 minutes
          aligning your magical energy to it while holding the implement.
        </p>

        <h2 id="battle">Battle Spells</h2>
        <p>
          Exploding fireballs to decimate foes or healing a fallen foe after
          they take a mortal blow are all examples of <b>battle spells</b>.
          Battle spells tend to be powerful effects used primarily in combat to
          cause harm to enemies or protect allies. Battle spells are ranked by
          spell tier and categorized by{" "}
          <Link className="internal-link" to="/battle-spells">
            magic traditions
          </Link>{" "}
          .
        </p>
        <h3 className="header">Magic Traditions</h3>
        <p>
          All battle spells belong to{" "}
          <Link className="internal-link" to="/battle-spells">
            magic traditions
          </Link>{" "}
          . Every tradition represents a theme of magical effects that share
          common effects. For example, the fire magic tradition provides spells
          that manipulate fire.
        </p>
        <h4 className="header">Learning Magic Traditions</h4>
        <p>
          When you learn a{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          , you also learn a tier 0 battle spell from that tradition. Once you
          know a magic tradition, you can learn higher tier battle spells from
          it. If a feature makes you learn a magic tradition that you already
          know, then you instead learn another tier 0 battle spell from that
          tradition.
        </p>

        <h2 id="freeform">Freeform Magic</h2>
        <p>
          Heroes with magically relevant experiences can use freeform magic to
          interact with the world, overcome challenges, and produce magical
          effects outside of combat. Freeform magic is limited by the magic
          traditions the hero knows and their tier. A hero who only knows the
          fire magic tradition cannot freeze water into ice. As a hero's tier
          increases, so too does the power and scope of the magical effects they
          can produce.
        </p>
        <p>
          Minor magical effects, such as lighting a candle or cleaning dirt off
          clothing, can be performed without a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          . When a hero attempts more significant magic where the outcome is
          uncertain or there are meaningful consequences for failure, the GM
          calls for a skill roll. Freeform magic does not cost mana.
        </p>
        <h3 className="header">Scaling of Freeform Magic</h3>
        <p>
          Here are some examples of appropriate use of freeform magic at each
          tier. The GM determines whether a proposed magical effect is
          appropriate for the hero's tier.
        </p>
        <ScrollableTable label="Scaling of freeform magic">
          <thead>
            <tr>
              <th style={{ padding: "0 10px" }}>Hero Tier</th>
              <th>Appropriate Examples</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>
                Magically unlock a door, create an illusory disguise, freeze a
                small pool of water.
              </td>
            </tr>
            <tr>
              <td>2</td>
              <td>
                Reshape a stone passage, conceal a group with illusion magic,
                part a river.
              </td>
            </tr>
            <tr>
              <td>3</td>
              <td>
                Freeze a lake, restore a broken castle, conceal an entire
                settlement with illusion magic.
              </td>
            </tr>
          </tbody>
        </ScrollableTable>
        <h3 className="header">Freeform Magic Examples</h3>
        <p>
          For example, a hero needs to leap across a wide chasm and the GM asks
          for a skill roll. The hero invokes their experience “shaman of the
          elven woods” to use magic to help them jump. Knowing the air
          tradition, the hero uses freeform magic to summon a gust of wind to
          push them across the chasm. The hero makes their skill roll, and after
          adding their experience bonus, they succeeded!
        </p>
        <p>
          In another example, a GM asks for a skill roll to bypass a locked
          door. The hero lacks any thievery skills, but their experience
          “archmage’s apprentice” might be useful in finding a magical solution.
          Using their time tradition, the hero attempts freeform magic to
          magically age the door’s lock until it falls apart. The hero makes
          their skill roll, and after adding their experience bonus, they
          succeeded!
        </p>

        <h2 id="ritual">Rituals</h2>
        <p>
          Returning the dead to life, teleporting across continents, and
          traveling between realms are examples of rituals. Unlike battle
          spells, rituals are not categorized by magic tradition. All rituals
          are tier 3.
        </p>
        <h3 className="header">Learning Rituals</h3>
        <p>
          A tier 3 hero with a magically relevant experience can learn a ritual
          by acquiring and studying a scroll or other source containing the
          ritual's instructions.
        </p>
        <h3 className="header">Performing Rituals</h3>
        <p>
          Rituals do not cost mana. Instead, each ritual specifies the amount of
          time required to perform it.
        </p>
        <h4 className="header">Primary Spellcaster</h4>
        <p>
          The hero performing the ritual is the primary spellcaster. At the end
          of the ritual's casting time, the primary spellcaster makes a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          . The result determines the magical effect produced, as described in
          the ritual. While participating in a ritual, a creature cannot perform
          other activities.
        </p>
        <h4 className="header">Aiding a Ritual</h4>
        <p>
          Creatures with relevant magical experiences can assist the primary
          spellcaster in performing a ritual. For each assisting spellcaster,
          the primary spellcaster gains <Modifier type="f" count="1" /> to the
          ritual's skill roll.
        </p>
        <p>
          During prolonged rituals, assisting spellcasters can take turns
          maintaining the ritual to allow others to eat or sleep. However, the
          primary spellcaster must begin and complete the ritual.
        </p>

        <h3 className="header">Available Rituals</h3>
        <p>
          Below are the currently known rituals. With GM permission, new rituals
          can be created.
        </p>
        {ritualSpells[0].map(({ title, spell, actType }, index) => (
          <SpellAccordion
            open={isOpen(title)}
            key={index}
            stacked
            title={title}
            content={spell}
            actType={actType}
            ref={(panel) => {
              spellRefs.current[removeParenthesisPart(title).toLowerCase()] = panel;
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default MagicRules;

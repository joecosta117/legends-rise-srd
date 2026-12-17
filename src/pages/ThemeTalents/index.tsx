import "./index.scss";
import { useState } from "react";
import { TalentAccordion } from "../../components/Accordion/TalentAccordion";
import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import ToolTip from "../../components/ToolTip";

function ThemeTalents() {
  const [isRules, setRules] = useState(true);
  const [isArcane, setArcane] = useState(false);
  const [isCunning, setCunning] = useState(false);
  const [isDivine, setDivine] = useState(false);
  const [isMartial, setMartial] = useState(false);
  const [isNature, setNature] = useState(false);

  const handleArcane = () => {
    setArcane(true);
    setCunning(false);
    setDivine(false);
    setMartial(false);
    setNature(false);
    setRules(false);
  };

  const handleCunning = () => {
    setArcane(false);
    setCunning(true);
    setDivine(false);
    setMartial(false);
    setNature(false);
    setRules(false);
  };

  const handleDivine = () => {
    setArcane(false);
    setRules(false);
    setCunning(false);
    setDivine(true);
    setMartial(false);
    setNature(false);
  };

  const handleMartial = () => {
    setArcane(false);
    setCunning(false);
    setRules(false);
    setDivine(false);
    setMartial(true);
    setNature(false);
  };

  const handleNature = () => {
    setArcane(false);
    setCunning(false);
    setRules(false);
    setDivine(false);
    setMartial(false);
    setNature(true);
  };

  const handleOverview = () => {
    setArcane(false);
    setCunning(false);
    setRules(true);
    setDivine(false);
    setMartial(false);
    setNature(false);
  };

  const arcaneT1Talents = [
    {
      title: "Arcane Improviser",
      content: (
        <span>
          You can attempt{" "}
          <Link className="internal-link" to="/rules/magic#freeform">
            freeform magic
          </Link>{" "}
          with a{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          you don't know, but you take <Modifier type="mf" count="1" /> to the{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          .
        </span>
      ),
    },
    {
      title: "Arcane Message",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can send a short message to another creature within the same
          continent, increasing to within the same realm at tier 2 and later
          anywhere at tier 3. The receiver can send a short message back to you.
        </span>
      ),
    },
    {
      title: "Artificer",
      content: (
        <span>
          You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          related to recalling information on relics and the{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            craft downtime activity
          </Link>
          .
        </span>
      ),
    },
    {
      title: "Familiar",
      content: (
        <span>
          You gain the service of a minor spirit that takes the form of a tiny
          creature such as an animal or construct. Your familiar’s defenses
          equal 8 + your proficiency bonus and it has hit points equal to double
          your proficiency bonus, but the familiar isn't strong enough to fight.
          You and your familiar can telepathically communicate with one another
          within 1 mile, increasing to within the same continent at tier 2 and
          later within the same realm at tier 3. When the familiar is reduced to
          0 hit points, it dies, but you can resummon it at full hit points by
          spending a recovery. After a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can freely resummon the familiar.
        </span>
      ),
    },
    {
      title: "Magic Specialist",
      content: (
        <span>
          Choose one{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          you know. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you use{" "}
          <Link className="internal-link" to="/rules/magic#freeform">
            freeform magic
          </Link>{" "}
          with the chosen magic tradition. You can choose this theme talent more
          than once, but each time you must pick a different magic tradition.
        </span>
      ),
    },
    {
      title: "Rapid Downtime",
      content: (
        <span>
          During a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can do a{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime activity
          </Link>
          , but you can't spend gold to attempt additional downtime activities
          during this rest.
        </span>
      ),
    },
    {
      title: "Sense Magic",
      content: (
        <span>
          You can always detect magic near you, such as in the same room, but
          you don’t know the precise location or nature of the magic. Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can heighten your senses to discern the precise location and
          nature of magic within the same room, or within 1 mile at tier 2, or
          within your realm at tier 3.
        </span>
      ),
    },
  ];
  const arcaneT2Talents = [
    {
      title: "Rapid Construction",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can use an action to do the{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            craft downtime activity
          </Link>
          .
        </span>
      ),
    },
    {
      title: "Safe Haven",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you construct a small structure of arcane energy that lasts for 24
          hours and qualifies as a safe location for a safe rest. You and
          creatures you designate can freely enter and leave your arcane haven,
          but no other creatures can enter.
        </span>
      ),
    },
    {
      title: "Spell Learner",
      content: (
        <span>
          During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , when you choose to train as your downtime activity, you can learn a{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>
          .
        </span>
      ),
    },
    {
      title: "Scry",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can magically locate and spy on an object or creature within
          your realm or anywhere at tier 3. If the object is familiar to you or
          the creature is friendly, you discover the target's location and you
          observe the target's immediate surroundings for a scene. If the object
          isn't familiar to you or the creature isn't friendly, make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          . On a partial success or higher, the ability works as mentioned
          before, but also on a partial success or lower, your spying is
          detected.
        </span>
      ),
    },
  ];
  const arcaneT3Talents = [
    {
      title: "Legendary Scholar",
      content: (
        <span>
          You have acquired a supernatural breadth of knowledge. Whenever you
          make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          to recall information, you treat your tier as one higher.
        </span>
      ),
    },
    {
      title: "Master Mage",
      content: (
        <span>
          You have acquired enough of a reputation to attract apprentices that
          are eager to learn from you. During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , you gain an extra downtime activity that represents the assistance
          of your apprentices. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you can leverage your apprentices.
        </span>
      ),
    },
    {
      title: "Arcane Wonders",
      content: (
        <span>
          When you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          for{" "}
          <Link className="internal-link" to="/rules/magic#freeform">
            freeform magic
          </Link>{" "}
          with a magic tradition that you know, you treat your tier as one
          higher.
        </span>
      ),
    },
  ];
  const cunningT1Talents = [
    {
      title: "Chameleon",
      content: (
        <span>
          You can spend 1 minute to disguise yourself as any creature of your
          size. You can also mimic voices, gaining{" "}
          <Modifier type="f" count="1" /> on{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          to deceive others with a mimicked voice.
        </span>
      ),
    },
    {
      title: "Doublespeak",
      content: (
        <span>
          You can speak in cloaked language and hidden meanings with allies in a
          way others can’t easily understand your true intent without a
          successful{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          .
        </span>
      ),
    },
    {
      title: "Flashback",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , when you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          , you can retroactively say how you prepared for a challenge to gain{" "}
          <Modifier type="f" count="1" /> to the skill roll.
        </span>
      ),
    },
    {
      title: "Polyglot",
      content:
        "You know enough languages to communicate with anyone, even if you don’t share a common language.",
    },
    {
      title: "Right Tool for the Job",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can declare that you have any non-magical item of your tier on
          your person. Items created this way can't be sold.
        </span>
      ),
    },
    {
      title: "Rapid Downtime",
      content: (
        <span>
          During a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can do a{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime activity
          </Link>
          , but you can't spend gold to attempt additional downtime activities
          during this rest.
        </span>
      ),
    },
    {
      title: "Wide Network",
      content: (
        <span>
          Once per significant location, such as a town or city, you can create
          a non-player character (NPC) that you know in the area. You gain{" "}
          <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          with your contact.
        </span>
      ),
    },
  ];
  const cunningT2Talents = [
    {
      title: "Jack of All Trades",
      content:
        "Choose a theme talent from another theme that is lower than your tier. You can choose this theme talent multiple times.",
    },
    {
      title: "Master of Lies",
      content: (
        <span>
          Your lies can't be detected by creatures or effects of your tier or
          lower.
        </span>
      ),
    },
    {
      title: "Untraceable",
      content: (
        <span>
          Creatures or effects of your tier or lower can't track you or
          determine your whereabouts through mundane or magical means unless you
          allow them to.
        </span>
      ),
    },
    {
      title: "Walk in Shadows",
      content: (
        <span>
          Outside of combat, you can freely enter a shadow and emerge from
          another shadow within sight.
        </span>
      ),
    },
  ];
  const cunningT3Talents = [
    {
      title: "Guildmaster",
      content: (
        <span>
          You have started your own guild of thieves, assassins, spies, or other
          underhand followers. During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , you gain an extra downtime activity that represents the assistance
          of your guild. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you can leverage your guild members.
        </span>
      ),
    },
    {
      title: "Legendary Trickster",
      content: (
        <span>
          You have gained supernatural cunning and are able to pull off
          impossible stunts such as stealing one’s armor before their very eyes.
          Whenever you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          related to trickery such as deception or stealing, you treat your tier
          as one higher.
        </span>
      ),
    },
    {
      title: "Veil of Night",
      content: (
        <span>
          Your trickery has tapped into deep magic that enshrouds you from the
          sight of others. You are always{" "}
          <Link className="internal-link" to="/rules/combat#stealth">
            invisible
          </Link>{" "}
          unless you choose to be visible. At the start of a combat encounter,
          you become visible for the scene as you can’t maintain concentration
          while in imminent danger.
        </span>
      ),
    },
  ];
  const divineT1Talents = [
    {
      title: "Aid of the Faithful",
      content:
        "Once per significant location, such as a town or city, you can declare that there is a small church or shrine to your deity. The location can provide basic shelter and any occupants are friendly to you.",
    },
    {
      title: "Augury",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can ask a higher power about the outcome of a proposed course of
          action. The entity replies in a one word answer (good, bad, or
          unknown) to the best of its knowledge.
        </span>
      ),
    },
    {
      title: "Desperate Prayer",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , after seeing the result of a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          , you can ask a higher power to upgrade the roll result.
        </span>
      ),
    },
    {
      title: "Divine Awareness",
      content: (
        <span>
          Within the same room or nearby area, you can sense the presence of
          undead and creatures from the outer realms, such as angels, fiends, or
          faeries. Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can heighten your senses to discern the precise location and
          nature of the creatures within the same room, or within 1 mile at tier
          2, or within your realm at tier 3.
        </span>
      ),
    },
    {
      title: "Faithful Servitor",
      content: (
        <span>
          You gain the service of a minor, tiny angelic or fiendish spirit
          depending on your deity. Your servitor’s defenses equal 8 + your
          proficiency bonus and it has hit points equal to double your
          proficiency bonus, but the servitor isn't strong enough to fight. You
          and the servitor can telepathically communicate with one another
          within 1 mile, increasing to within the same continent at tier 2 and
          later within the same realm at tier 3. When the servitor is reduced to
          0 hit points, it dies, but you can resummon it at full hit points by
          spending a recovery. After a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can freely resummon the servitor.
        </span>
      ),
    },
    {
      title: "Rapid Downtime",
      content: (
        <span>
          During a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can do a{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime activity
          </Link>
          , but you can't spend gold to attempt additional downtime activities
          during this rest.
        </span>
      ),
    },
    {
      title: "Supernatural Counsel",
      content: (
        <span>
          When you pray over a creature, you can discern whether it is suffering
          from a curse, possession, disease or other supernatural affliction,
          including the nature of that affliction.
        </span>
      ),
    },
  ];
  const divineT2Talents = [
    {
      title: "Divine Sanctuary",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can consecrate a location no larger than a small keep. Creatures
          of your tier or lower cannot enter with the intention of harming those
          within it, but creatures already within aren't expelled. The
          consecration ends after 24 hours.
        </span>
      ),
    },
    {
      title: "Eyes of Truth",
      content:
        "You always know if someone of your tier or lower is lying to you.",
    },
    {
      title: "Purifying Touch",
      content:
        "With a quick prayer and touch, you can cure creatures of both mundane and magical afflictions, such as curses or possessions, of your tier or lower.",
    },
    {
      title: "Spell Learner",
      content: (
        <span>
          During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , when you choose to train as your downtime activity, you can learn a{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          .
        </span>
      ),
    },
  ];
  const divineT3Talents = [
    {
      title: "Archpriest",
      content: (
        <span>
          You have gathered your own following of faithful that believe your
          teachings and edicts on faith. During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , you gain an extra downtime activity that represents the assistance
          of your flock. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you can leverage your faithful followers.
        </span>
      ),
    },
    {
      title: "Minor Miracle",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can call upon your deity to perform a miracle consistent with
          their divine nature and domain. The GM determines how this manifests,
          such as a god of the sea parting the ocean for safe travel.
        </span>
      ),
    },
    {
      title: "Legendary Prophet",
      content: (
        <span>
          You are supernaturally connected to the divine. Whenever you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          concerning the gods, their servants, or religion, you treat your tier
          as one higher.
        </span>
      ),
    },
  ];
  const martialT1Talents = [
    {
      title: "Adrenaline Rush",
      content: (
        <span>
          You can push your body beyond your limits. You can take direct damage
          equal to your proficiency bonus to gain{" "}
          <Modifier type="f" count="1" /> to a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          .
        </span>
      ),
    },
    {
      title: "Mercenary",
      content: (
        <span>
          If you use your martial skills to earn gold as a{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime activity
          </Link>
          , you treat the result of your{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          as one roll result higher.
        </span>
      ),
    },
    {
      title: "Natural Leader",
      content: (
        <span>
          When you help an ally on a{" "}
          <Link
            className="internal-link"
            to="/rules/skills#helping-another-hero"
          >
            skill roll
          </Link>{" "}
          or{" "}
          <Link className="internal-link" to="/rules/skills#group-rolls">
            group skill roll
          </Link>
          , the bonus you give to the final skill roll increases to{" "}
          <Modifier type="f" count="2" />.
        </span>
      ),
    },
    {
      title: "Protector",
      content:
        "When an ally close to you takes damage from a non-combat related danger, you can instead take the damage.",
    },
    {
      title: "Rapid Downtime",
      content: (
        <span>
          During a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can do a{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime activity
          </Link>
          , but you can't spend gold to attempt additional downtime activities
          during this rest.
        </span>
      ),
    },
    {
      title: "Risk Taker",
      content: (
        <span>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to damage taken as a consequence of{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>
          .
        </span>
      ),
    },
    {
      title: "Warrior Kinship",
      content: (
        <span>
          In any significant settlement, you can find fellow warriors willing to
          offer you basic hospitality, share information about local dangers and
          discuss military affairs. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when interacting with fellow warriors, such as guards or soldiers.
        </span>
      ),
    },
  ];
  const martialT2Talents = [
    {
      title: "Heroic Reputation",
      content: (
        <span>
          Your name and deeds are widely known. People are hesitant to cross
          you, influential figures readily grant you audiences, and fellow
          warriors recognize your accomplishments. You gain{" "}
          <Modifier type="f" count="1" /> on{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          where your reputation benefits you or your allies.
        </span>
      ),
    },
    {
      title: "Mighty Deed",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can treat the result of your{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          as one roll result higher.
        </span>
      ),
    },
    {
      title: "Save the Day",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , when an ally would suffer a consequence from a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          , you can intervene and prevent that consequence by describing how you
          rescue them.
        </span>
      ),
    },
    {
      title: "Technique Learner",
      content: (
        <span>
          During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , when you choose to train as your downtime activity, you can learn a{" "}
          <Link className="internal-link" to="/fighting-styles">
            fighting style
          </Link>{" "}
          .
        </span>
      ),
    },
  ];
  const martialT3Talents = [
    {
      title: "General",
      content: (
        <span>
          You have started your own mercenary company of soldiers. During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , you gain an extra downtime activity that represents the assistance
          of your soldiers. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you can leverage your troops.
        </span>
      ),
    },
    {
      title: "Living Legend",
      content: (
        <span>
          Your legendary heroism inspires others. You start off each game
          session with an additional{" "}
          <Link className="internal-link" to="/rules/rolling#hero-point">
            hero point
          </Link>
          . When you spend a hero point on a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          , you and all allies gain <Modifier type="f" count="1" /> to skill
          rolls until the end of the session. This benefit can only be gained
          once per session.
        </span>
      ),
    },
    {
      title: "Legendary Athlete",
      content: (
        <span>
          You possess supernatural physicality and can do stunts impossible for
          mortals, such as swimming up a waterfall or breaking a mundane castle
          wall with a punch. Whenever you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          requiring athleticism, you treat your tier as one higher.
        </span>
      ),
    },
  ];
  const natureT1Talents = [
    {
      title: "Apothecary",
      content: (
        <span>
          You can craft natural poultices and other herbal remedies that enhance
          one’s physical capabilities. After a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can create a number of poultices equal to your proficiency
          bonus, but unused poultices lose their potency after your next safe
          rest. A creature can spend an action to use a poultice to gain one of
          the following effects of your choice: swim speed 1 for a scene, climb
          speed 1 for a scene, <ToolTip preset="night" /> for a scene, cure a
          non-magical disease.
        </span>
      ),
    },
    {
      title: "Consult Spirits",
      content: (
        <span>
          You reach out to the ancient spirits that inhabit the land, plants,
          and elements. Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can speak to ancient spirits for a scene. The spirits do their
          best to answer your questions, but their knowledge is limited to the
          nearby area.
        </span>
      ),
    },
    {
      title: "Extreme Survivalist",
      content: (
        <span>
          You know how to keep your allies safe from elemental hazards usually
          found in the wilds. You and your companions gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to damage taken from environmental hazards and gain{" "}
          <Modifier type="f" count="1" /> on{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          to navigate environmental hazards. These types of hazards could
          include landslides, slipping off a cliffside, enduring a snowstorm, or
          weathering the fire realm’s supernatural heat.
        </span>
      ),
    },
    {
      title: "Faerie Hospitality",
      content: (
        <span>
          You can find hidden faerie gatherings and settlements in the
          wilderness. Their inhabitants are willing to offer hospitality,
          information and unusual bargains, provided you respect their customs.
        </span>
      ),
    },
    {
      title: "Nature Companion",
      content: (
        <span>
          You befriend an animal, small elemental spirit, or small faerie. Your
          nature companion’s defenses equal 8 + your proficiency bonus and it
          has hit points equal to double your proficiency bonus, but the nature
          companion isn't strong enough to fight. You and your companion can
          telepathically communicate with one another within 1 mile, increasing
          to within the same continent at tier 2 and later within the same realm
          at tier 3. When the companion is reduced to 0 hit points, it dies, but
          you can resummon it at full hit points by spending a recovery. After a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can freely resummon the companion.
        </span>
      ),
    },
    {
      title: "Primal Talents",
      content: (
        <span>
          You are attuned to the natural world. You gain one of the following:
          climb speed equal to your land speed, <ToolTip preset="night" />, or
          swim speed equal to your land speed. You can choose this theme talent
          multiple times, choosing a different option each time.
        </span>
      ),
    },
    {
      title: "Rapid Downtime",
      content: (
        <span>
          During a{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can do a{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime activity
          </Link>
          , but you can't spend gold to attempt additional downtime activities
          during this rest.
        </span>
      ),
    },
  ];
  const natureT2Talents = [
    {
      title: "Shapeshifter",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can transform into an animal of large size or smaller. Your
          Guard equals 8 plus your proficiency bonus, and if you take any
          damage, you revert back to your normal form.
        </span>
      ),
    },
    {
      title: "Speak with Nature",
      content:
        "You can freely converse with animals and plants. Animals and plants of your tier or lower are generally friendly toward you and willing to provide information or reasonable assistance, provided doing so doesn't endanger them.",
    },
    {
      title: "Spell Learner",
      content: (
        <span>
          During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , when you choose to train as your downtime activity, you can learn a{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          .
        </span>
      ),
    },
    {
      title: "Tree Travel",
      content: (
        <span>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , you can teleport yourself and your allies through one tree to
          another tree within the same continent, or within the same realm at
          tier 3.
        </span>
      ),
    },
  ];
  const natureT3Talents = [
    {
      title: "Grove Leader",
      content: (
        <span>
          You have gathered like-minded followers of nature around you to form
          your own grove much like a priest has a temple. During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , you gain an extra downtime activity that represents the assistance
          of your grove. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you can leverage members of your grove.
        </span>
      ),
    },
    {
      title: "Legendary Naturalist",
      content: (
        <span>
          You are supernaturally one with nature. Whenever you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          about interacting with the natural world, elemental realms, or green
          realm, you treat your tier as one higher.
        </span>
      ),
    },
    {
      title: "Skies Answer to Me",
      content:
        "You control the weather around you in a 10-mile radius, such as melting the snow in a tundra by warming the environment.",
    },
  ];

  return (
    <div className="theme-talents">
      <div className="theme-talents-content">
        <div className="tab-items">
          <div
            className="tab-items__tab"
            onClick={handleOverview}
            data-selected={isRules}
          >
            <p>Overview</p>
          </div>
          <div className="tab-items__divider">|</div>
          <div
            className="tab-items__tab"
            onClick={handleArcane}
            data-selected={isArcane}
          >
            <p>Arcane</p>
          </div>
          <div className="tab-items__divider">|</div>
          <div
            className="tab-items__tab"
            onClick={handleCunning}
            data-selected={isCunning}
          >
            <p>Cunning</p>
          </div>
          <div className="tab-items__divider">|</div>
          <div
            className="tab-items__tab"
            onClick={handleDivine}
            data-selected={isDivine}
          >
            <p>Divine</p>
          </div>
          <div className="tab-items__divider">|</div>
          <div
            className="tab-items__tab"
            onClick={handleMartial}
            data-selected={isMartial}
          >
            <p>Martial</p>
          </div>
          <div className="tab-items__divider">|</div>
          <div
            className="tab-items__tab"
            onClick={handleNature}
            data-selected={isNature}
          >
            <p>Nature</p>
          </div>
        </div>

        {isRules && (
          <div>
            <h1>Themes</h1>
            <p>
              Each class is categorized by Themes, which determines what theme
              talents you can choose at later levels. There are five themes:
            </p>
            <ul>
              <li>
                <span>
                  <b>Arcane:</b> You use arcane magic to manifest creative
                  solutions.
                </span>
              </li>
              <li>
                <span>
                  <b>Cunning:</b> You excel at subterfuge and employ cunning.
                </span>
              </li>
              <li>
                <span>
                  <b>Divine:</b> You pray to your faith for aid to handle
                  challenges.
                </span>
              </li>
              <li>
                <span>
                  <b>Martial:</b> You rely on your physical prowess and presence
                  outside of fighting.
                </span>
              </li>
              <li>
                <span>
                  <b>Nature:</b> You are an expert in navigating beyond
                  civilization.
                </span>
              </li>
            </ul>
            <p>
              At 2nd, 4th, 6th, and 9th level, choose a theme talent from your
              class’s theme. You can only pick a theme talent of your tier or
              lower.
            </p>
          </div>
        )}

        {isArcane && (
          <div>
            <h1>Arcane Theme</h1>
            <p>
              You see challenges as puzzles to solve through clever use of
              magic, usually arcane in nature.
            </p>
            <h2>Tier 1 Theme Talents</h2>
            {arcaneT1Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
            <h2>Tier 2 Theme Talents</h2>
            {arcaneT2Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
            <h2>Tier 3 Theme Talents</h2>
            {arcaneT3Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
          </div>
        )}
        {isCunning && (
          <div>
            <h1>Cunning Theme</h1>
            <p>
              With clever tricks and expert knowledge, you navigate challenges
              out of combat.
            </p>
            <h2>Tier 1 Theme Talents</h2>
            {cunningT1Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
            <h2>Tier 2 Theme Talents</h2>
            {cunningT2Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
            <h2>Tier 3 Theme Talents</h2>
            {cunningT3Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
          </div>
        )}
        {isDivine && (
          <div>
            <h1>Divine Theme</h1>
            <p>
              You resolve challenges through prayer or magic you channel from a
              higher power, such as a deity or the heavens.
            </p>
            <h2>Tier 1 Theme Talents</h2>
            {divineT1Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
            <h2>Tier 2 Theme Talents</h2>
            {divineT2Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
            <h2>Tier 3 Theme Talents</h2>
            {divineT3Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
          </div>
        )}
        {isMartial && (
          <div>
            <h1>Martial Theme</h1>
            <p>
              You rely on your warrior training as well as your physical prowess
              to surpass any challenge you face.
            </p>
            <h2>Tier 1 Theme Talents</h2>
            {martialT1Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
            <h2>Tier 2 Theme Talents</h2>
            {martialT2Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
            <h2>Tier 3 Theme Talents</h2>
            {martialT3Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
          </div>
        )}
        {isNature && (
          <div>
            <h1>Nature Theme</h1>
            <p>
              You feel at home in the wilds. You understand how to best navigate
              the dangers of nature, as well as tap into ancient, primal magic.
            </p>
            <h2>Tier 1 Theme Talents</h2>
            {natureT1Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
            <h2>Tier 2 Theme Talents</h2>
            {natureT2Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
            <h2>Tier 3 Theme Talents</h2>
            {natureT3Talents.map(({ title, content }) => (
              <TalentAccordion key={title} title={title}>
                {content}
              </TalentAccordion>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ThemeTalents;

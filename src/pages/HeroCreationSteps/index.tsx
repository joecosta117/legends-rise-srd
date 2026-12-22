import { backgroundInfo } from "../../content/experiences";
import { useCollectionTarget } from "../../utils/useCollectionTarget";
import "./index.scss";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import { Link } from "react-router-dom";
import ScrollableTable from "../../components/ScrollableTable";
import {
  Users,
  Swords,
  BookOpen,
  Backpack,
  Shield,
  ChevronsUp,
  UserRound,
  ArrowRight,
  Sparkles,
  Sword,
} from "lucide-react";

function HeroCreationSteps() {
  useCollectionTarget();
  // const knackInfo = (
  //   <div>
  //     <p>
  //       All heroes learn two knacks at 1st level, of which players define
  //       themselves. A knack is a word or phrase that represent specific talents,
  //       skills, or characterists your hero possesses. As your hero progresses,
  //       they will automatically gain more knacks.
  //     </p>
  //     <p>
  //       Here are some examples of knacks you could pick, but feel free to make
  //       up your own:
  //     </p>
  //     <p>
  //       <b>Characteristics:</b>{" "}
  //       <i>
  //         athletic, bookworm, charming, helpful, intimidating, leader, lone
  //         wolf, silver tongue, survivor, young and naive
  //       </i>
  //     </p>
  //     <p>
  //       <b>Skills:</b>{" "}
  //       <i>
  //         animal friend, ancient history, dragon lore, military tactics, lock
  //         picking, perception, sneaking, tinkering, tracking
  //       </i>
  //     </p>
  //     <p>
  //       <b>Phrases:</b>{" "}
  //       <i>
  //         always a step ahead, burn it all down, for the greater good, keep them
  //         guessing, I still remember, it's all a part of the plan, love is my
  //         shield, nature provides, pain makes you stronger
  //       </i>
  //     </p>
  //   </div>
  // );

  return (
    <div className="hero-creation-steps">
      <div className="hcs-content">
        <h1 id="rules">Hero Creation</h1>
        <p>
          Who will you bring to the table? Follow these five steps to create your
          1st-level adventurer, or use the Hero Editor to guide you through
          character creation and advancement. Prefer pencil and paper?{" "}
          <Link className="internal-link" to="/printable-character-sheets">
            Print a blank character sheet
          </Link>.
        </p>
        <aside className="sheet">
          <div>
            <h2>
              <UserRound aria-hidden />
              Create Your Hero
            </h2>
            <p>
              Use the Hero Editor to build your character, explore hero options,
              and automatically generate a playable character sheet. You can save
              and edit your hero as you advance.
            </p>
          </div>
          <Link className="button button--primary" to="/hero-editor">
            Open Hero Editor <ArrowRight size={17} aria-hidden />
          </Link>
        </aside>
        <nav aria-label="Hero creation steps">
          <Link to="#rules/step-1-choose-an-ancestry">
            <Users aria-hidden /> 1. Ancestry
          </Link>
          <Link to="#rules/step-2-choose-a-class-and-subclass">
            <Swords aria-hidden /> 2. Class and Subclass
          </Link>
          <Link to="#rules/step-3-choose-experiences">
            <BookOpen aria-hidden /> 3. Experiences
          </Link>
          <Link to="#rules/step-4-choose-equipment">
            <Backpack aria-hidden /> 4. Equipment
          </Link>
          <Link to="#rules/step-5-finalize-defenses">
            <Shield aria-hidden /> 5. Defenses
          </Link>
        </nav>
        <p className="skip">
          Joining a higher-level campaign?{" "}
          <Link
            className="internal-link"
            to="#rules/optional-step-6-starting-at-higher-level"
          >
            See optional starting rewards
          </Link>
          .
        </p>
        <h2 id="rules/step-1-choose-an-ancestry" className="step">
          <Users aria-hidden></Users>
          <span>Step 1:</span> Choose an Ancestry
        </h2>
        <p>
          Your ancestry represents who your hero’s people are, whether they be
          humans or elves. Ancestries grant your hero special powers.
        </p>
        <Link className="button button--secondary" to="/ancestries">
          <Users size={18} aria-hidden />
          Explore Ancestries
          <ArrowRight size={17} aria-hidden />
        </Link>
        <h2 id="rules/step-2-choose-a-class-and-subclass" className="step">
          <Swords aria-hidden></Swords>
          <span>Step 2:</span> Choose a Class and Subclass
        </h2>
        <p>
          Choose a class for your hero, which represents your training and
          talents as an adventurer. Classes grant your hero many abilities and
          powers. You also choose a <b>subclass</b>, which represents a further
          specialization of your chosen class.
        </p>
        <p>
          Your class determines your starting hit points, recoveries, training,
          and class features. Depending on your class, you might also choose
          fighting styles, techniques, magic traditions, battle spells, and
          talents. Follow the 1st-level instructions on your chosen class's
          page.
        </p>
        <Link className="button button--secondary" to="/classes">
          <Swords size={18} aria-hidden />
          Explore Classes
          <ArrowRight size={17} aria-hidden />
        </Link>

        <h2 id="rules/step-3-choose-experiences" className="step">
          <BookOpen aria-hidden></BookOpen>
          <span>Step 3:</span> Choose Experiences
        </h2>
        <p>
          At 1st level, you choose two <b>experiences</b> for your hero. Your
          experiences represent your hero's background, expertise, and
          personality traits. When your hero makes a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>
          , you can invoke a relevant experience to add their proficiency bonus
          to the roll. You can't invoke more than one experience per skill roll.
          For example, a hero with the experience "dragon hunter" could invoke
          this experience to add their proficiency bonus on their skill roll to
          track a dragon in the forest.
        </p>
        <InfoAccordion
          id="rules/creating-your-experiences"
          title="Creating Your Experiences"
          content={backgroundInfo}
        />
        <Link className="button button--secondary" to="/rules/skills">
          <BookOpen size={18} aria-hidden />
          View Skill Rules
          <ArrowRight size={17} aria-hidden />
        </Link>

        {/* <h3 className="header">Invoking Knacks</h3>
        <p>
          You can invoke your knacks when you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          to add <Modifier type="f" count="1" /> to the result. For example, a
          hero can invoke their knack “stealth” to try to move past goblin
          sentires without being noticed. The hero then gains{" "}
          <Modifier type="f" count="1" /> to their skill roll. You can only
          invoke up to one knack per skill roll.
        </p>
        <Accordion title="Choosing Your Knacks" content={knackInfo} /> */}

        <h2 id="rules/step-4-choose-equipment" className="step">
          <Backpack aria-hidden></Backpack>
          <span>Step 4:</span> Choose Equipment
        </h2>
        <p>
          Each class determines your starting equipment. For heroes trained in
          armor and weapons, you can pick from a number of different armor and
          weapons.
        </p>
        <div className="two-buttons">
          <Link className="button button--secondary" to="/armor">
            <Shield size={18} aria-hidden />
            Explore Armor
            <ArrowRight size={17} aria-hidden />
          </Link>
          <Link className="button button--secondary" to="/weapons">
            <Sword size={18} aria-hidden />
            Explore Weapons
            <ArrowRight size={17} aria-hidden />
          </Link>
        </div>

        <h2 id="rules/step-5-finalize-defenses" className="step">
          <Shield aria-hidden></Shield>
          <span>Step 5:</span> Finalize Defenses
        </h2>
        <p>
          Characters in Legends Rise have two defenses against attacks:{" "}
          <b>Guard</b> and <b>Spirit</b>. Each defense has a number associated
          with it that serves as the TN that{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack rolls
          </Link>{" "}
          are made against.
        </p>
        <ul className="defenses">
          <li id="rules/guard" className="defense">
            <b data-type="EVN">
              <Shield aria-hidden></Shield>
              Guard (GRD):
            </b>{" "}
            Represents your hero’s protection from physical threats, such as
            blocking weapon attacks, dodging a dragon’s fire breath, or
            withstanding poison.
          </li>
          <li id="rules/spirit" className="defense">
            <b data-type="RES">
              <Sparkles aria-hidden></Sparkles>
              Spirit (SPT):
            </b>{" "}
            Represents your hero’s protection from threats against your essence,
            mind, or soul, such as overcoming mind control, withstanding raw
            arcane energy, or resisting unholy corruption.
          </li>
        </ul>
        <h3 id="rules/calculating-defenses" className="header">
          Calculating Defenses
        </h3>
        <div className="formula">8 + Proficiency Bonus</div>
        <p>
          Guard and Spirit both start at <b>8 + your proficiency bonus</b> (10
          at 1st level). They are also improved in the following order:
        </p>
        <ol>
          <li>Your class gives you bonuses to one or both defenses.</li>
          <li>Your defenses can also be improved by wearing certain armor.</li>
          <li>Any other bonuses from your ancestry or other features.</li>
        </ol>
        <p>
          For example, Darian’s proficiency bonus is +2 at 1st level, so both
          Guard and Spirit start at 10. Their class gives them +1 to Guard,
          which brings their Guard to 11. Darian then decides to wear light
          armor, which increases their Guard by +1 to 12.
        </p>

        <div className="calculation">
          <strong>10 Base</strong> + <strong>1 Class</strong> +{" "}
          <strong>1 Armor</strong> = <strong>12 Guard</strong>
        </div>
        <h2
          id="rules/optional-step-6-starting-at-higher-level"
          className="step optional"
        >
          <ChevronsUp aria-hidden></ChevronsUp>
          <span>Optional Step 6:</span> Starting at Higher Level
        </h2>
        <p>
          Although it's recommended to start at 1st level, some campaigns might
          begin at higher levels. When starting at a higher level, look at the{" "}
          <Link className="internal-link" to="/classes#progression-table">
            level progression table
          </Link>{" "}
          to see what features you get from higher levels. For equipment, you
          can still use your class’s starting equipment, but depending on the
          level, you might start with gold and relics:
        </p>
        <ScrollableTable label="Starting rewards at higher levels">
          <thead>
            <tr>
              <th>Starting Level</th>
              <th>Gold</th>
              <th>Relics</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>2–4</td>
              <td>1</td>
              <td>None</td>
            </tr>
            <tr>
              <td>5–7</td>
              <td>3</td>
              <td>One tier 1 relic</td>
            </tr>
            <tr>
              <td>8–10</td>
              <td>9</td>
              <td>One tier 1 relic and one tier 2 relic</td>
            </tr>
          </tbody>
        </ScrollableTable>
      </div>
    </div>
  );
}

export default HeroCreationSteps;

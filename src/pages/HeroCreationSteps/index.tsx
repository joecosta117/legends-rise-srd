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
  FileSpreadsheet,
  ExternalLink,
  ArrowRight,
  Sparkles,
  Sword,
} from "lucide-react";

function HeroCreationSteps() {
  useCollectionTarget();
  const backgroundInfo = (
    <div>
      <p>
        You create two experiences for your hero at 1st level. As your hero
        progresses, they will automatically gain more experiences. Here are some
        suggestions on the creating your hero's experiences:
      </p>
      <p>
        <b>Backgrounds:</b>{" "}
        <i>
          Bodyguard, Criminal, Historian, Hunter, Inventor, Knight, Mercenary,
          Noble, Pirate, Priest, Scholar, Soldier, Survivalist, Templar, Thief,
          Wizard
        </i>
      </p>
      <p>
        <b>Personality Traits:</b>{" "}
        <i>
          Ambitious, Animal Friend, Brave, Charming, Idealist, Liar, Lone Wolf,
          Reckless, Respected, Vengeful, Wise, Young and Naive
        </i>
      </p>
      <p>
        <b>Phrases:</b>{" "}
        <i>
          Always a Step Ahead, Burn It All Down, For the Greater Good, Keep Them
          Guessing, I Still Remember, It's All a Part of the Plan, Love Is My
          Shield, Nature Provides, Pain Makes You Stronger
        </i>
      </p>
      <h3 className="header">Tips on Creating Experiences</h3>
      <p>
        Your hero is unique because of their own story, so here are some
        guidelines for coming up with appropriate experiences.
      </p>
      <h4 className="header">Use Your Class</h4>
      <p>
        Choose at least one experience that reflects your class's training or
        expertise. If your hero practices magic, consider choosing an experience
        that reflects their magical knowledge or abilities, as this can be used
        when performing freeform magic and learning rituals.
      </p>
      <h4 className="header">World Build</h4>
      <p>
        Instead of choosing a single word, add some details from the world your
        hero lives in. For example, instead of <i>thief</i> as an experience,
        choose <i>thief of the black rose guild</i>. Instead of <i>lone wolf</i>
        , choose <i>lone wolf from the golden city</i>. By adding world related
        details to your experiences, you help ground your hero into the story
        and world you and your GM are crafting together. Cementing your hero’s
        experience in the campaign setting makes your hero feel more real in the
        fiction and gives story hooks for your GM to use.
      </p>
      {/* <p>
        <b>Professions, Trades, or Connections:</b> Did your hero have any
        professional training prior to adventuring, such as being a blacksmith
        or being a diplomat? Or maybe they belong to a thieves guild or another
        organization?
      </p> */}

      {/* <h3 className="header">Background Examples</h3>
      <p>
        Take a look at some of these examples of backgrounds and how they can be
        applicable out of combat.
      </p>
      <h4 className="header">Templar of the Sun God</h4>
      <p>This hero could use their background in the following situations:</p>
      <ul>
        <li>
          <span>To recall information on obscure religious lore.</span>
        </li>
        <li>
          <span>
            To use their militant training to break down a heavy door.
          </span>
        </li>
        <li>
          <span>
            Find their party shelter for the night with a local church.
          </span>
        </li>
      </ul>
      <h4 className="header">Magician of the Thousand Eye Cult</h4>
      <p>This hero could use their background in the following situations:</p>
      <ul>
        <li>
          <span>Identify the magical effects of a magical object.</span>
        </li>
        <li>
          <span>Obtain knowledge of cults and other dark groups.</span>
        </li>
        <li>
          <span>Understand forbidden magic.</span>
        </li>
      </ul> */}

      {/* <h4 className="header">Other Background Examples</h4>
      <p>
        Besides the ones mentioned in detail, see the below list for some other
        ideas. In general, it's better to come up with your own backgrounds that
        are tailored towards your hero.
      </p>
      <ul>
        <li>
          <span>
            <i>Acrobat of the Grand Circus</i>
          </span>
        </li>
        <li>
          <span>
            <i>Academy Archaeologist</i>
          </span>
        </li>
        <li>
          <span>
            <i>Agent of the Guild</i>
          </span>
        </li>
        <li>
          <span>
            <i>Archmage’s Apprentice</i>
          </span>
        </li>
        <li>
          <span>
            <i>Assassin of the Bloody Knives Gang</i>
          </span>
        </li>
        <li>
          <span>
            <i>Blessed of the Seven</i>
          </span>
        </li>
        <li>
          <span>
            <i>Con Artist Wanted by the City</i>
          </span>
        </li>
        <li>
          <span>
            <i>Exiled Princess on the Run</i>
          </span>
        </li>
        <li>
          <span>
            <i>Pirate of the West Seas</i>
          </span>
        </li>
        <li>
          <span>
            <i>Survivor of the Red Death</i>
          </span>
        </li>
      </ul> */}

      {/* <h4 className="header">Evocative, Not Simple</h4>
      <p>
        An experience shouldn’t be a single word, but instead should be a short
        phrase or title. Instead of picking the background <i>fighter</i> for
        your warrior, figure out what type of fighting your hero did in the
        past. Did your hero learn combat as a gladiator, mercenary,
        bounty-hunter, soldier, or knight? Now you know the type of fighting,
        where did your hero learn to use weapons or who taught them or did they
        earn any prestige for their combat prowess? Now your warrior’s
        background could be <i>mercenary of the dreaded Sun Company</i>!
      </p>
      <p>
        A good rule of thumb is that a background should follow the same
        structure: <i>[Noun] of the [Setting Information]</i> or{" "}
        <i>[Noun] from the [Location]</i> or <i>[Adjective] [Noun]</i>. Feel
        free to deviate from this structure, but take a look at the below
        examples of simple versions vs more evocative backgrounds.
      </p>
      <ul>
        <li>
          <span>
            <i>Wizard</i> vs <i>Runaway Apprentice of the Archmage</i>
          </span>
        </li>
        <li>
          <span>
            <i>Soldier</i> vs <i>Veteran of the Great War</i>
          </span>
        </li>
        <li>
          <span>
            <i>Priest</i> vs <i>Exorcist of the Holy Order</i>
          </span>
        </li>
        <li>
          <span>
            <i>Noble</i> vs <i>Exiled Princess from the Iron Kingdom</i>
          </span>
        </li>
        <li>
          <span>
            <i>Farmer</i> vs <i>Great Plains Farmer</i>
          </span>
        </li>
        <li>
          <span>
            <i>Rogue</i> vs <i>Smuggler of the Shadow Network</i>
          </span>
        </li>
        <li>
          <span>
            <i>Orphan</i> vs <i>Street Urchin from the Capital</i>
          </span>
        </li>
        <li>
          <span>
            <i>Ranger</i> vs <i>Dragon Hunter</i>
          </span>
        </li>
      </ul>
      <p>
        Evocative backgrounds help you better understand your hero’s backstory,
        and also establishes their ties to the game world. Cementing your hero’s
        backstory in the campaign setting makes your hero feel more real in the
        fiction and gives story hooks for your GM to use.
      </p> */}
    </div>
  );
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
          Who will you bring to the table? Start with a hero sheet and follow
          these five steps to create your 1st-level adventurer.
        </p>
        <aside className="sheet">
          <div>
            <h2>
              <FileSpreadsheet aria-hidden />
              Your Character Sheet
            </h2>
            <p>
              Make a copy of the empty hero sheet in your Google Drive, then
              edit your own copy as you go.
            </p>
          </div>
          <a
            className="button button--primary"
            target="_blank"
            rel="noopener noreferrer"
            href="https://docs.google.com/spreadsheets/d/10AUYI0NB5eaLV8NIlhpq8890wbQaZaupdt8BCWV14Uc/edit?usp=sharing"
          >
            Open Character Sheet <ExternalLink size={17} aria-hidden />
          </a>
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

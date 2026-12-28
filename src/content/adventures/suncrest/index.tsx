import { Link } from "react-router-dom";
import { ReadAloud, Teaching } from "../../../components/Adventure/Passages";
import Modifier from "../../../components/Modifier";
import { monsterBlock } from "../../../components/Bestiary/monsterEntry";
import { monsterStats } from "../../../components/Monster/monsterStats";
import ZoneDiagram from "../../../components/Adventure/ZoneDiagram";
import RescueCountdown from "../../../components/Adventure/RescueCountdown";
import { shakenThreshold } from "../../../components/Monster/rules";
import ScrollableTable from "../../../components/ScrollableTable";
import ToolTip from "../../../components/ToolTip";
import { deara } from "../../adventuringCompanions";
import { adventures } from "..";
import {
  dragonHP,
  lair,
  partySizes,
  suncrestSetup,
  type SuncrestSetup,
} from "./encounters";
import { cultist, dragon, flameDrake, guard, jailedKobolds } from "./monsters";

export const suncrest = adventures.find(
  (entry) => entry.id === "shadows-beneath-suncrest",
)!;

const parties = partySizes.map(suncrestSetup);

const jailerScaling = (
  <ScrollableTable
    label="Kobold Jailers by party size"
    className="party-scaling"
  >
    <thead>
      <tr>
        <th scope="col">Heroes</th>
        <th scope="col">Kobold Guards</th>
        <th scope="col">Cultists</th>
        <th scope="col">Flame Drakes</th>
      </tr>
    </thead>
    <tbody>
      {parties.map(({ heroes, guards, cultist, drakes }) => (
        <tr key={heroes}>
          <th scope="row">{heroes}</th>
          <td>{guards}</td>
          <td>{Number(cultist)}</td>
          <td>{drakes}</td>
        </tr>
      ))}
    </tbody>
  </ScrollableTable>
);

export function suncrestSections(setup: SuncrestSetup) {
  const hpRows = setup.print
    ? parties.map(({ heroes, hp }) => ({ heroes: [heroes], hp }))
    : dragonHP;
  return scenes(setup, hpRows, setup.print ? monsterStats : monsterBlock);
}

const scenes = (
  setup: SuncrestSetup,
  hpRows: typeof dragonHP,
  block: typeof monsterBlock,
) => [
  {
    id: "introduction",
    title: "Introduction and Preparation",
    content: (
      <>
        <p>
          Welcome to Legends Rise! This adventure introduces new players to the
          game through a rescue mission in a kobold-infested cave. It showcases
          freeform exploration, combat, difficult choices, a skill encounter,
          and a cinematic battle against a dragon.
        </p>
        <p>
          Use any of the six{" "}
          <Link className="internal-link" to="/pregenerated-heroes">
            pregenerated heroes
          </Link>{" "}
          from the Legends Rise website, or let players{" "}
          <Link className="internal-link" to="/hero-creation-steps">
            create their own
          </Link>{" "}
          1st-level heroes. The adventure assumes the heroes are willing to help
          others and seek membership in the Platinum Scales adventuring guild.
        </p>
        <h3>Preparation</h3>
        <p>
          Read the entire adventure, paying particular attention to the two
          combat encounters, the rescue countdown, and the final encounter’s
          lighting rules. Adjust the number of enemies or the dragon’s hit
          points to the number of player heroes.
        </p>
        <h3>What You’ll Need</h3>
        <ul>
          <li>
            <strong>Digital play.</strong> Access to the{" "}
            <Link className="internal-link" to="/rules">
              Legends Rise rules
            </Link>
            , hero sheets, and dice roller. Keep this adventure and the relevant
            monster statistics open for reference.
          </li>
          <li>
            <strong>Paper play.</strong>{" "}
            <Link className="internal-link" to="/printable-character-sheets">
              Printed hero sheets
            </Link>
            , a copy of this adventure, pencils, scratch paper, and d4, d6, d8,
            d10, d12 and d20 dice.
          </li>
          <li>
            <strong>For either format.</strong> Optional tokens, coins,
            miniatures, or a simple whiteboard sketch to represent battlefield
            zones. No grid or detailed battle map is needed.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "introduction-to-play",
    title: "Introduction to Play",
    content: (
      <>
        <ReadAloud>
          <p>
            Legends Rise is a fantasy roleplaying game. Each of you plays a hero
            with unique abilities. Together, we tell the story of your
            adventure. Tell me what your hero wants to do; sometimes I’ll ask
            you to roll dice to see what happens. We’ll learn the rules as we
            go.
          </p>
        </ReadAloud>
        <p>
          Give everyone a moment to read their sheet and ask questions. Point
          out their{" "}
          <Link className="internal-link" to="/rules/combat#hp-damage">
            hit points
          </Link>{" "}
          (HP),{" "}
          <Link className="internal-link" to="/rules/combat#rules/recoveries">
            recoveries
          </Link>
          ,{" "}
          <Link className="internal-link" to="/rules/rolling#proficiency-bonus">
            proficiency bonus
          </Link>{" "}
          (PB),{" "}
          <Link
            className="internal-link"
            to="/rules/skills#rules/step-2-invoking-experiences"
          >
            experiences
          </Link>
          , and abilities. Each hero begins with a{" "}
          <Link className="internal-link" to="/rules/rolling#hero-point">
            hero point
          </Link>
          , which can reroll a d20 and keep the higher result, be given to an
          ally for a reroll, or be spent for an extraordinary feat with the GM’s
          approval.
        </p>
        <Teaching>
          <p>
            When a player attempts something risky, ask for a d20{" "}
            <Link
              className="internal-link"
              to="/rules/skills#making-skill-rolls"
            >
              skill roll
            </Link>
            , adding PB if an experience is relevant. Normal difficulty: 15+ is
            a success, 10–14 is a partial success, and 9 or less is a failure.
            Adjust the result up one step for easy rolls or down one for hard
            rolls. <Modifier type="f" count="1" /> adds 1d4 and{" "}
            <Modifier type="mf" count="1" /> subtracts 1d4. They cancel
            one-for-one, and each extra net{" "}
            <Link
              className="internal-link"
              to="/rules/rolling#rules/fortunes-and-misfortunes"
            >
              fortune or misfortune
            </Link>{" "}
            increases the die size (up to d12).
          </p>
        </Teaching>
      </>
    ),
  },
  {
    id: "adventure-begins",
    title: "Adventure Begins",
    content: (
      <>
        <ReadAloud>
          <p>
            You are a group of allies seeking membership in the renowned
            Platinum Scales adventuring guild. The guild has sent you to the
            remote village of Suncrest to prove yourselves.
          </p>
        </ReadAloud>
        <p>
          Pause and invite each player to introduce their hero: their name,
          appearance, and why they have chosen the life of an adventurer.
        </p>
        <ReadAloud>
          <p>
            Suncrest has a problem. For weeks, livestock has been disappearing
            in the dead of night. The villagers believe the local kobold clan is
            responsible, and have offered a reward to anyone who can put an end
            to the thefts.
          </p>
          <p>
            When you arrive, you discover that matters are worse than you were
            told. A young boy named Tomas disappeared two nights ago. Another
            group of adventurers arrived yesterday and set off toward the
            kobolds’ home in the nearby hills. You follow their trail.
          </p>
          <p>
            After several hours of travel, you arrive at a cave entrance marked
            by blood and signs of a recent battle. Somewhere inside, a child may
            still be alive.
          </p>
        </ReadAloud>
        <p>
          <strong>You Are Heroes.</strong> The boy’s safety is more important
          than beating the other adventurers to the reward. Suncrest and the
          Platinum Scales offer 3 gold per hero for resolving the trouble, and
          the guild can grant membership.{" "}
          <Link className="internal-link" to="/rules/gold">
            Gold
          </Link>{" "}
          is abstracted wealth; 1 gold can purchase a typical weapon, piece of
          armor, magical consumable, or comparable goods.
        </p>
      </>
    ),
  },
  {
    id: "scene-1",
    title: "Scene 1: Fallen Adventurers",
    content: (
      <>
        <ReadAloud>
          <p>
            Inside the cave, you find the bodies of slain kobold guards, their
            blood staining the cavern walls. Torches line the tunnel as you
            descend deeper into the hillside.
          </p>
          <p>
            After several minutes, you hear groaning from a deep pit blocking
            your path. Spears line the bottom. A robed human man lies crumpled
            over one of them, and a gnome woman lies motionless beside him. A
            black-armored orc woman clutches a broken spear point lodged in her
            side. She groans in pain, but unlike her companions, she is still
            alive.
          </p>
        </ReadAloud>
        <h3>Crossing the Pit</h3>
        <p>
          A hero can try jumping across, edging along the wall, or another
          plausible method. Make a normal{" "}
          <Link className="internal-link" to="/rules/skills#making-skill-rolls">
            skill roll
          </Link>{" "}
          when the approach is uncertain. A clever solution, such as a secure
          rope bridge or Brenna’s{" "}
          <Link className="internal-link" to="/rules/magic#freeform">
            freeform earth magic
          </Link>{" "}
          forming a bridge, can make further rolls unnecessary.
        </p>
        <ScrollableTable label="Crossing the pit">
          <thead>
            <tr>
              <th scope="col">Result</th>
              <th scope="col">Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Success</th>
              <td>Cross safely.</td>
            </tr>
            <tr>
              <th scope="row">Partial success</th>
              <td>
                Cross, but with a consequence (e.g., a glancing spear causes 2
                physical damage).
              </td>
            </tr>
            <tr>
              <th scope="row">Failure</th>
              <td>
                Fall into the pit and take 4 physical damage; allies can help
                the hero climb out.
              </td>
            </tr>
          </tbody>
        </ScrollableTable>
        <h3>Deara Wants Vengeance</h3>
        <p>
          Deara asks the heroes to help her escape the pit. She promises to
          fight alongside them if they let her, but her desire for vengeance is
          obvious.
        </p>
        <p>
          <strong>Appearance.</strong> An orc woman in black scale armor,
          carrying a shield marked with a bloody, armored dragon. A successful
          skill roll identifies it as the symbol of Apophis, the Destroyer, a
          violent deity of war and destruction.
        </p>
        <p>
          <strong>Personality.</strong> Gruff, angry, and bloodthirsty. Her
          companions are dead, and she wants the kobolds to pay.
        </p>
        <p>
          <strong>What she knows.</strong> She, Samuel (the robed human), and
          Iggy (the gnome) were hired by Suncrest through the Crimson Shield, an
          adventuring guild with a dark reputation. They killed the guards near
          the entrance, then stumbled into the spear pit.
        </p>
        <ReadAloud>
          <p>
            “Get me out of here. Those filthy creatures killed Samuel and Iggy.
            Help me up, and I’ll help you make them pay.”
          </p>
        </ReadAloud>
        <h3>What the Heroes Choose</h3>
        <ul>
          <li>
            <strong>Rescue and recruit Deara.</strong> She helps fight the
            jailers and can provide{" "}
            <Link className="internal-link" to="/rules/combat#rules/healing">
              healing
            </Link>
            . She remains an independent NPC with her own motives; the GM
            controls her. Do not increase encounter difficulty to compensate for
            her.
          </li>
          <li>
            <strong>Rescue her without recruiting her.</strong> She can retreat
            from the caves, or leave the heroes to pursue her own interests. She
            may later become an ally or a rival.
          </li>
          <li>
            <strong>Leave or oppose her.</strong> Allow the heroes to decide how
            to respond to her pleas or threats. Resolve their choice naturally
            without requiring her to join the adventure.
          </li>
        </ul>
        <p>
          As an{" "}
          <Link className="internal-link" to="/companions">
            adventuring companion
          </Link>
          , Deara can{" "}
          <Link className="internal-link" to="/combat-abilities#rally">
            rally
          </Link>{" "}
          and benefit from{" "}
          <Link className="internal-link" to="/rules/combat#rules/healing-npcs">
            healing abilities
          </Link>{" "}
          normally. She spent 1 recovery to <ToolTip preset="heal" /> before the
          heroes found her in the pit.
        </p>
        {block(deara, { starting: { hp: 6, recoveries: 4 } })}
        <p>
          Deara can assist the heroes, but should not make their choices for
          them. If she accompanies them, her hatred of the kobolds matters in{" "}
          <Link className="internal-link" to="#scene-3">
            Scene 3
          </Link>
          .
        </p>
        <p>
          Let the heroes{" "}
          <Link className="internal-link" to="/combat-abilities#rally">
            rally
          </Link>{" "}
          after the pit: outside combat, they can freely spend{" "}
          <Link className="internal-link" to="/rules/combat#rules/recoveries">
            recoveries
          </Link>
          . Each hero <ToolTip preset="heals" /> equal to their{" "}
          <ToolTip preset="shakenVal" /> with each recovery spent.
        </p>
      </>
    ),
  },
  {
    id: "scene-2",
    title: "Scene 2: Kobold Jailers",
    content: (
      <>
        <ReadAloud>
          <p>
            The tunnel opens into a large cavern. Makeshift cells along the
            walls hold four thin kobolds. One, dressed in dirty white robes,
            protests until an armored guard jabs him with the blunt end of a
            spear. Nearby, other kobolds laugh while affectionately petting a
            large red, wingless dragon.
          </p>
        </ReadAloud>
        <p
          className="jailer-count"
          aria-live={setup.print ? undefined : "polite"}
        >
          The jailers attack on sight.
          {!setup.print && (
            <>
              {" "}
              For <strong>{setup.heroes} heroes</strong>, use {setup.guards}{" "}
              kobold guards{setup.cultist ? ", 1 kobold cultist," : ""} and{" "}
              {setup.drakes} flame drake.
            </>
          )}
        </p>
        {setup.print && jailerScaling}
        <p>
          <strong>Scaling:</strong> For 3 heroes, omit the cultist. For 5–6
          heroes, add one guard per hero beyond four. Do not count Deara or the
          prisoners among the player heroes.
        </p>
        <h3>Battlefield Zones</h3>
        <ZoneDiagram
          label="Jailers’ battlefield zones"
          layout={setup.jail}
          print={setup.print}
        >
          {setup.extraGuards > 0 && (
            <p className="zone-note">
              {setup.extraGuards} additional{" "}
              {setup.extraGuards === 1 ? "guard" : "guards"} · Jail Cells or
              Weapon Rack
            </p>
          )}
        </ZoneDiagram>
        <p>
          All three zones are adjacent to one another. The tunnel leads into the
          cavern; the cells and weapon rack are on opposite sides of it. Place
          each additional guard in either cavern zone.
        </p>
        <p>
          Opening the cells takes a maneuver and a successful skill roll, or
          using the key on the weapon rack. The prisoners can join the fight as
          one{" "}
          <Link className="internal-link" to="/encounters#rules/minion-rules">
            minion group
          </Link>{" "}
          if freed. They are not foes to defeat to end the encounter.
        </p>
        <h3>Running the Encounter</h3>
        <p>
          The guards swarm a hero to take advantage of pack tactics. The cultist
          uses dark blessing on the guards and attacks from near the drake. The
          drake prefers ranged attacks. Spread the damage from the cultist and
          drake among the other heroes instead of having every foe attack one
          hero.
        </p>
        <Teaching>
          <p>
            Choose a hero to take the first turn, then alternate hero and enemy
            turns until all have acted. A creature normally gets{" "}
            <Link
              className="internal-link"
              to="/combat-abilities#rules/types-of-basic-abilities"
            >
              an action and a maneuver
            </Link>{" "}
            (or two maneuvers). Actions are red on hero sheets, maneuvers green,
            reactions orange, free actions purple. Reactions require their
            trigger and are limited to one per round; free actions follow their
            own timing. Explain how to{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>{" "}
            between adjacent zones,{" "}
            <Link className="internal-link" to="/combat-abilities#help">
              help
            </Link>
            ,{" "}
            <Link className="internal-link" to="/combat-abilities#study">
              study
            </Link>
            ,{" "}
            <Link className="internal-link" to="/combat-abilities#interact">
              interact
            </Link>
            , and use abilities as the situation calls for them.
          </p>
          <p>
            Roll a d20 and add PB when proficient. An{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            succeeds if it meets or exceeds Guard or Spirit. A critical success
            is at least 5 higher and adds PB to base damage. Heroes deal half
            damage on a failed attack; ordinary enemy attacks deal none (
            <Link
              className="internal-link"
              to="/encounters#rules/major-threats"
            >
              major
            </Link>{" "}
            and{" "}
            <Link className="internal-link" to="/encounters#rules/boss-threats">
              boss
            </Link>{" "}
            enemies also deal half on failure). Apply critical and success
            effects as listed. Make one attack roll for an ability with multiple
            targets; compare it to each target’s defense. At 0 HP a hero starts{" "}
            <Link className="internal-link" to="/rules/combat#dying">
              dying
            </Link>
            .{" "}
            <Link
              className="internal-link"
              to="/rules/combat#resistances-and-weaknesses"
            >
              Resistance
            </Link>{" "}
            downgrades an attack result (or halves automatic damage); weakness
            upgrades it (or doubles automatic damage).{" "}
            <Link
              className="internal-link"
              to="/abilities-and-keywords#rules/keywords/escalation"
            >
              Escalation
            </Link>{" "}
            upgrades an ability’s attack result on round 3 or later.
          </p>
        </Teaching>
        <p>
          <strong>After the fight.</strong> The encounter ends when the jailers
          are defeated, flee, or surrender. Let heroes freely{" "}
          <Link className="internal-link" to="/combat-abilities#rally">
            rally
          </Link>{" "}
          and refresh resources that return at the{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            end of a scene
          </Link>
          , including mana and encounter abilities.
        </p>
        <h3>Allies and Enemies</h3>
        <p>
          The guards, cultist and drake are standard threats. The number in
          parentheses after HP is the <ToolTip preset="shakenVal" />.
        </p>
        {block(jailedKobolds, {
          type: "Group of four Small Humanoids · optional allies · HP and damage per minion",
        })}
        {block(flameDrake)}
        {block(guard)}
        {block(cultist)}
      </>
    ),
  },
  {
    id: "scene-3",
    title: "Scene 3: Divided Clan",
    content: (
      <>
        <p>
          Whether the prisoners are freed or still in the cells, the kobold in
          dirty white robes introduces himself as Groop. He begs the heroes to
          listen before they decide what to do with him and his people.
        </p>
        <h3>Groop</h3>
        <p>
          <strong>Appearance.</strong> A malnourished kobold in dirty white
          robes.
        </p>
        <p>
          <strong>Personality.</strong> Earnest, frightened for his clan, and
          desperate to end Leeka’s rule.
        </p>
        <p>
          <strong>What he knows:</strong>
        </p>
        <ul>
          <li>
            Groop was the previous leader of Clan Fierceclaw. His clan lived
            without animosity toward Suncrest until a priestess named Leeka
            arrived several months ago with a dragon egg.
          </li>
          <li>
            Leeka gained the clan’s favor and converted many of them to worship
            the Mother of Nightmares. The creature that hatched was a dragon of
            shadows, eternally hungry.
          </li>
          <li>
            Leeka ordered livestock stolen to feed the dragon and jailed those
            who resisted. Some prisoners were fed to it. When it tired of kobold
            flesh, she had Tomas abducted.
          </li>
          <li>
            Tomas is alive, locked in an enchanted cage deeper in the tunnels.
            Patrols and traps guard the way. Groop knows a safer route.
          </li>
        </ul>
        <h3>A Difficult Choice</h3>
        <p>
          Groop asks the heroes to free the prisoners and help overthrow Leeka.
          If Deara is present, she argues that the kobolds cannot be trusted and
          should be killed.
        </p>
        <ReadAloud>
          <p>
            <strong>Deara (if present):</strong> “Samuel and Iggy are dead
            because of these creatures. And now you want me to trust one? How do
            we know he isn’t leading us into another trap?”
          </p>
          <p>
            <strong>Groop (in response to distrust):</strong> “You lost friends.
            Groop lost friends too. Leeka fed them to the hungry one. Please. No
            more dying.”
          </p>
        </ReadAloud>
        <ul>
          <li>
            <strong>Free the prisoners and accept Groop’s help.</strong> They
            are grateful. Groop leads the heroes through the tunnels, granting{" "}
            <Modifier type="f" count="1" /> on their skill rolls throughout{" "}
            <Link className="internal-link" to="#scene-4">
              Scene 4
            </Link>
            .
          </li>
          <li>
            <strong>Free them but decline an escort.</strong> They can leave or
            hide somewhere safe. The heroes continue without Groop’s guidance.
          </li>
          <li>
            <strong>Leave them jailed or refuse their help.</strong> Groop still
            tells the heroes where Tomas is held, hoping they will end the
            sacrifices. They receive no <Modifier type="f" /> from his guidance.
          </li>
          <li>
            <strong>Confront Deara or harm the prisoners.</strong> Follow the
            heroes’ decisions and the NPCs’ motives. Deara may accept their
            decision, need convincing, or part ways. If Groop is killed or
            driven away, the heroes can follow the tunnels and the sound of
            Tomas crying.
          </li>
        </ul>
        <Teaching>
          <p>
            Encourage the players to speak in character and make their own
            decision. Don’t require a roll when a reasonable agreement is
            reached through roleplay. The rescue remains possible regardless of
            their choice.
          </p>
        </Teaching>
      </>
    ),
  },
  {
    id: "scene-4",
    title: "Scene 4: Rescue the Child",
    content: (
      <>
        <ReadAloud>
          <p>
            Beyond the jail cells, the tunnels twist and descend deeper into the
            hillside. Crude symbols have been carved into the cavern walls,
            depicting a winged creature surrounded by writhing shadows. The
            occasional sound of kobold voices echoes through the passages.
            Somewhere in the distance, you hear a child crying. The child is
            still alive, but you’ll need to find him before the kobolds discover
            your presence.
          </p>
        </ReadAloud>
        <p>
          If Groop accompanies the heroes, he raises a claw to his lips. “Quiet
          now. Many traps. Many guards. Groop knows the way.”
        </p>
        <h3>
          <Link className="internal-link" to="/encounters#skill-encounter">
            Skill Encounter
          </Link>
          : Rescue the Child
        </h3>
        <p>
          Use <strong>a d6</strong> as a{" "}
          <Link
            className="internal-link"
            to="/rules/skills#rules/positive-countdowns"
          >
            positive countdown
          </Link>
          , setting it to the <strong>number of player heroes (3–6)</strong>.
          Each hero takes one turn in order and makes one{" "}
          <Link className="internal-link" to="/rules/skills#making-skill-rolls">
            skill roll
          </Link>{" "}
          describing how they contribute to the rescue. Continue in rounds until
          the countdown reaches 0. Enemies do not take turns; their actions
          arise through complications.
        </p>
        <p>
          Most rolls are normal. Apply easy or hard difficulty when warranted by
          circumstances. If the heroes freed Groop and accept his guidance, they
          gain <Modifier type="f" count="1" /> on skill rolls during this scene.
        </p>
        {!setup.print && <RescueCountdown initial={setup.countdown} />}
        <ScrollableTable label="Rescue countdown outcomes">
          <thead>
            <tr>
              <th scope="col">Skill result</th>
              <th scope="col">Countdown and consequence</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Critical success</th>
              <td>Reduce by 2.</td>
            </tr>
            <tr>
              <th scope="row">Success</th>
              <td>Reduce by 1.</td>
            </tr>
            <tr>
              <th scope="row">Partial success</th>
              <td>Reduce by 1, with a complication.</td>
            </tr>
            <tr>
              <th scope="row">Failure</th>
              <td>No progress; suffer a complication.</td>
            </tr>
            <tr>
              <th scope="row">Critical failure</th>
              <td>
                No progress; suffer an additional or more severe complication.
              </td>
            </tr>
          </tbody>
        </ScrollableTable>
        <div className="suggested-pacing">
          <h4>Suggested Pacing</h4>
          <p>For four heroes:</p>
          <dl>
            <div>
              <dt>3 remaining</dt>
              <dd>Find the correct passage.</dd>
            </div>
            <div>
              <dt>2</dt>
              <dd>Evade the guards and reach Tomas’s cage.</dd>
            </div>
            <div>
              <dt>1</dt>
              <dd>Overcome its magical ward.</dd>
            </div>
            <div>
              <dt>0</dt>
              <dd>Free Tomas.</dd>
            </div>
          </dl>
          <p>
            Combine or expand these beats for smaller or larger parties. Advance
            two beats on a critical success. Adapt to the heroes’ actions; these
            are not mandatory steps.
          </p>
        </div>
        <h3>Complications</h3>
        <p>
          Choose a consequence that follows from the attempted action. Keep the
          story moving; a partial success still makes progress.
        </p>
        <ul>
          <li>A sprung trap deals 2 physical damage to every hero.</li>
          <li>
            A trap or ambushing guard deals 4 physical damage to the acting
            hero.
          </li>
          <li>
            Loose debris obstructs the way, making the next relevant skill roll
            hard.
          </li>
          <li>
            An exhausting detour causes the acting hero to lose 1 recovery.
          </li>
          <li>
            A magical ward lashes out, dealing 4 necrotic damage to the acting
            hero.
          </li>
          <li>
            An escaping guard alerts Leeka. She expects intruders in{" "}
            <Link className="internal-link" to="#scene-5">
              Scene 5
            </Link>
            ; do not add another combat encounter.
          </li>
        </ul>
        <Teaching>
          <p>
            Ask players what they want to achieve before they roll. Let success
            move the rescue forward rather than demanding separate rolls for
            spotting every trap, locating the cage, and unlocking it. Give
            clever{" "}
            <Link className="internal-link" to="/rules/magic#freeform">
              freeform magic
            </Link>{" "}
            or good preparation an appropriate advantage. Illustrate progress as
            they navigate, find Tomas, evade patrols, and undo the cage’s
            enchantment.
          </p>
        </Teaching>
        <h3>Ideas for the Pregenerated Heroes</h3>
        <p>
          Players are free to approach the challenge however they wish. If
          someone is unsure how to contribute, offer examples like these.
        </p>
        <ScrollableTable label="Example contributions from the pregenerated heroes">
          <thead>
            <tr>
              <th scope="col">Hero</th>
              <th scope="col">Possible contribution</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Garrick Ashford</th>
              <td>
                Military Training: coordinate movement and time the group’s
                passage between patrols.
              </td>
            </tr>
            <tr>
              <th scope="row">Brenna Stoneheart</th>
              <td>
                Deep Tunnel Scout: navigate passages or use freeform earth magic
                to help the group bypass a trap.
              </td>
            </tr>
            <tr>
              <th scope="row">Rhogar Dawnscale</th>
              <td>
                Templar of the Sun Dragon: protect allies or recognize signs of
                a dark ritual.
              </td>
            </tr>
            <tr>
              <th scope="row">Pippa Thistlewick</th>
              <td>
                Aspiring Archmage: study the cage’s enchantment to find a way to
                unravel it.
              </td>
            </tr>
            <tr>
              <th scope="row">Lucien Vex</th>
              <td>
                Circus Acrobat: slip past hazards, reach a difficult spot, or
                distract a guard.
              </td>
            </tr>
            <tr>
              <th scope="row">Sylara Dawnleaf</th>
              <td>
                Monster Slayer or One with Nature: track the abductors, spot
                ambushes, or guide the group around danger.
              </td>
            </tr>
          </tbody>
        </ScrollableTable>
        <h3>The Rescue</h3>
        <p>
          When the countdown reaches 0, the heroes reach Tomas and free him from
          the cage. Do not require one more successful roll; the countdown
          represents the complete rescue.
        </p>
        <ReadAloud>
          <p>
            The strange markings on the cage flicker and fade. The little boy
            looks up at you, his face pale and streaked with tears. “Are you
            here to take me home?”
          </p>
        </ReadAloud>
        <p>
          <strong>Tomas.</strong> An exhausted, frightened eight-year-old who
          wants to return to his family. The cage’s magic has intensified his
          fears and nightmares.
        </p>
        <p>
          <strong>What he knows.</strong> Leeka threatened to feed him to the
          dragon, saying the cage would ripen him for the creature. The
          priestess and the creature are just a little further down the tunnels.
          The dragon recoils from torchlight.
        </p>
        <h3>Getting Tomas to Safety</h3>
        <p>
          The heroes may ask Groop or freed prisoners to escort Tomas if they
          trust them, persuade Deara to take him back, or personally escort him
          to a safe, cleared chamber or the entrance. Let the players ensure his
          safety before the final encounter. Do not have the child participate
          in the fight.
        </p>
        <p>
          Allow heroes to{" "}
          <Link className="internal-link" to="/combat-abilities#rally">
            rally
          </Link>{" "}
          and refresh resources that return when the scene ends. Remind them
          that recovering now is worthwhile: the dragon remains a threat to
          Suncrest and the clan. If the heroes choose to retreat with Tomas
          rather than confront the dragon, respect that choice and adjust the{" "}
          <Link className="internal-link" to="#epilogue">
            epilogue
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    id: "scene-5",
    title: "Scene 5: Dragon's Lair",
    content: (
      <>
        <ReadAloud>
          <p>
            A trail of dried blood leads to a pair of crude metal doors. Beyond
            them lies a vast cavern littered with animal bones. Near a throne
            fashioned from bones and rocks, a lone torch burns. Behind it, the
            cavern stretches into dim light.
          </p>
          <p>
            A kobold priestess in black robes stands beside the throne.
            “Intruders! You dare enter the sanctum of the Mother of Nightmares?”
            She turns toward the shadows. “Great one! More offerings have come.
            Feast upon them, and grant your faithful servant—”
          </p>
          <p>
            A serpentine shape lunges from the gloom. Pale eyes flash as its
            jaws close around the priestess. Her cries are abruptly silenced.
            The creature retreats into the shadows, and a low voice echoes
            through the cavern: “Still hungry.”
          </p>
        </ReadAloud>
        <p>
          If a guard alerted Leeka, adapt her greeting to reflect that she has
          been expecting the heroes. Begin combat immediately; the dragon uses
          frightening roar at the start of round 1, before anyone takes a turn.
        </p>
        <h3>Battlefield Zones</h3>
        <ZoneDiagram
          label="Dragon’s lair battlefield zones"
          layout={lair}
          print={setup.print}
        />
        <p>
          The three zones are connected in a line: Tunnel → Throne → Back of
          Cavern. The tunnel and back of the cavern are not directly adjacent.
          Each zone contains a torch that can be lit or extinguished.
        </p>
        <h3>Light and Darkness</h3>
        <ul>
          <li>
            <strong>Lit zones.</strong>{" "}
            <Link className="internal-link" to="/rules/adventuring#lighting">
              Normal lighting
            </Link>
            . The dragon is{" "}
            <Link className="internal-link" to="/conditions#vulnerable">
              vulnerable
            </Link>{" "}
            when here: attack rolls against it gain{" "}
            <Modifier type="f" count="1" />.
          </li>
          <li>
            <strong>Dim light.</strong> The back of the cavern begins in dim
            light. For this encounter, the gloom gives creatures{" "}
            <Link className="internal-link" to="/rules/combat#cover">
              cover
            </Link>
            , allowing them to{" "}
            <Link className="internal-link" to="/combat-abilities#hide">
              hide
            </Link>
            ; it does not itself blind creatures. Cover imposes{" "}
            <Modifier type="mf" count="1" /> on rolls requiring sight against
            covered targets.
          </li>
          <li>
            <strong>Torches.</strong> A hero can use{" "}
            <Link className="internal-link" to="/combat-abilities#interact">
              interact
            </Link>{" "}
            to light a torch with an appropriate means or extinguish one. A lit
            torch illuminates its zone. Suitable magic and other creative ways
            of bringing light work too. Removing the dragon’s only cover reveals
            it.
          </li>
          <li>
            <strong>Darkness.</strong> Create darkness produces{" "}
            <Link
              className="internal-link"
              to="/rules/adventuring#rules/lighting/darkness"
            >
              ordinary darkness
            </Link>
            , not magical darkness. It extinguishes ordinary flames in the zone,
            but new light can illuminate it. Creatures without{" "}
            <ToolTip preset="night" /> are{" "}
            <Link className="internal-link" to="/rules/combat#rules/blinded">
              blinded
            </Link>{" "}
            and treat others as{" "}
            <Link className="internal-link" to="/rules/combat#hidden">
              hidden
            </Link>
            . The dragon has{" "}
            <Link
              className="internal-link"
              to="/rules/adventuring#rules/vision/night-vision"
            >
              night vision
            </Link>
            . When the dragon’s next turn ends, the zone returns to its ambient
            lighting; extinguished torches remain out.
          </li>
        </ul>
        <h3>Adjusting the Encounter</h3>
        {setup.print && (
          <p>
            The statblock uses the four-hero baseline. Use the row for your
            party.
          </p>
        )}
        <ScrollableTable
          label="Young Umbral Dragon hit points by party size"
          className="party-scaling"
        >
          <thead>
            <tr>
              <th scope="col">Heroes</th>
              <th scope="col">HP</th>
              <th scope="col">Shaken</th>
            </tr>
          </thead>
          <tbody>
            {hpRows.map(({ heroes: sizes, hp }) => (
              <tr
                key={sizes[0]}
                aria-current={
                  (!setup.print && sizes.includes(setup.heroes)) || undefined
                }
              >
                <th scope="row">
                  {sizes.join("–")}
                  {!setup.print && sizes.includes(setup.heroes) && (
                    <span className="current-party"> · Selected</span>
                  )}
                </th>
                <td>{hp}</td>
                <td>{shakenThreshold(hp)}</td>
              </tr>
            ))}
          </tbody>
        </ScrollableTable>
        {block({ ...dragon, hp: setup.hp })}
        <p>
          <strong>
            <Link
              className="internal-link"
              to="/building-threats#rules/building-monsters/boss-actions"
            >
              Boss actions
            </Link>
            .
          </strong>{" "}
          Use these at the start of the listed rounds, outside the dragon’s
          turns. They do not use an action, maneuver, or reaction.
        </p>
        <h3>Running the Dragon</h3>
        <p>
          Use the dark rear zone to{" "}
          <Link className="internal-link" to="/combat-abilities#hide">
            hide
          </Link>
          , then{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          from concealment. The dragon prefers not to remain in lit areas; it
          may use{" "}
          <Link className="internal-link" to="/combat-abilities#interact">
            interact
          </Link>{" "}
          to snuff a torch or create darkness to conceal itself. Use both turns,
          but spread its attacks and avoid repeatedly targeting the most fragile
          hero. The dragon should feel dangerous, not unbeatable.
        </p>
        <Teaching>
          <p>
            Describe the dragon’s discomfort with the light and remind players
            that they can use their maneuvers to change the battlefield. To{" "}
            <Link
              className="internal-link"
              to="/rules/combat#rules/spotting-hidden-creatures"
            >
              spot a hidden creature
            </Link>{" "}
            within 1 zone in combat, use a maneuver and make a skill roll;
            against this same-tier dragon, a normal success reveals it. A{" "}
            <Link className="internal-link" to="/rules/combat#hidden">
              hidden
            </Link>{" "}
            creature becomes visible if it uses any hostile ability, loses
            cover, or is spotted. This encounter rewards cooperation and
            creative use of light.
          </p>
        </Teaching>
      </>
    ),
  },
  {
    id: "epilogue",
    title: "Epilogue",
    content: (
      <>
        <h3>After the Battle</h3>
        <p>
          If the heroes defeat the dragon, read or paraphrase the following.
        </p>
        <ReadAloud>
          <p>
            The dragon collapses. Shadows peel from its body like smoke, then
            dissipate into the cavern’s air. For the first time since you
            entered the caves, all is quiet.
          </p>
        </ReadAloud>
        <p>
          Give the heroes a moment to celebrate and decide what to do with the
          surviving kobolds and Deara.
        </p>
        <h3>The Fate of Clan Fierceclaw</h3>
        <p>
          If Groop and the prisoners were helped, Groop thanks the heroes. He
          promises to restore his clan and asks the heroes to convey his
          intentions to Suncrest.
        </p>
        <ReadAloud>
          <p>
            “No more stealing. No more sacrifices. Groop remembers what heroes
            did for his people.”
          </p>
        </ReadAloud>
        <p>
          The heroes can advocate for peace between the village and the
          surviving clan. If the clan was left without Groop’s leadership or the
          surviving kobolds scatter, the future relationship with Suncrest is
          uncertain. Let the outcome reflect the heroes’ choices rather than
          forcing reconciliation.
        </p>
        <h3>Deara and the Crimson Shield</h3>
        <p>
          If Deara is still with the heroes when they rescue Tomas, she
          grudgingly acknowledges their accomplishments. She need not abandon
          her beliefs or her allegiance to the Crimson Shield. If the heroes
          parted ways with her, she may instead become a future rival.
        </p>
        <ReadAloud>
          <p>
            “You saved the boy. I’ll give you that. But don’t expect the Crimson
            Shield to be so forgiving the next time our paths cross.”
          </p>
        </ReadAloud>
        <h3>Return to Suncrest</h3>
        <p>
          If the heroes return with Tomas, read or paraphrase the following:
        </p>
        <ReadAloud>
          <p>
            When you return to Suncrest, Tomas runs into his mother’s arms. Word
            of his rescue spreads quickly, and villagers gather to thank you.
            You came to Suncrest hoping to prove yourselves worthy of joining
            the Platinum Scales. Today, you have proven yourselves worthy of
            something greater. You have proven yourselves heroes.
          </p>
        </ReadAloud>
        <p>
          If the heroes rescued Tomas but left the dragon alive, celebrate the
          rescue, acknowledge that the threat remains, and leave the unresolved
          cave as a future adventure. If Tomas was not rescued, adjust the
          return to match what happened; do not narrate a reunion that did not
          occur.
        </p>
        <p>
          For a completed mission, award each hero 3 gold and membership in the
          Platinum Scales. If continuing into a campaign, this is an appropriate
          moment to advance the heroes to level 2.
        </p>
        <h3>Continuing the Story</h3>
        <p>
          The party’s choices can become threads for future adventures: an
          uneasy peace with Clan Fierceclaw, rivalry with the Crimson Shield, or
          new assignments from the Platinum Scales.
        </p>
      </>
    ),
  },
];

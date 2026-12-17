import { FeatureHeading } from "../../components/FeatureHeading";
import fortune from "../../assets/fortune-icon-v2.png";
import AbilityCard from "../../components/AbilityCard";
import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import ToolTip from "../../components/ToolTip";
export const ancestries = [
  {
    name: "Beastkin",
    description: (
      <p>
        Animal-like humanoids, beastkin all differ widely depending on their
        animal likeness. Originally creatures from the green realm, beastkin
        have formed communities in the mortal world.
      </p>
    ),
    size: "Choose small or medium, as beastkin typically are between 4 to 7 feet tall.",
    secondary: (
      <>
        <FeatureHeading as="h6">Primal Connection</FeatureHeading>
        <p>
          You can communicate with animals that resemble you, such a bird
          beastkin communicating with birds.
        </p>
      </>
    ),
    primary: (
      <>
        <FeatureHeading as="h6">Animal Characteristics</FeatureHeading>
        <p>Choose two characteristics from the following list.</p>
        <ul>
          <li>
            <span>
              <FeatureHeading as="b">Aquatic:</FeatureHeading> You can breathe underwater and gain a swim speed
              of 1.
            </span>
          </li>
          <li>
            <span>
              <FeatureHeading as="b">Behemoth:</FeatureHeading> Your size increases to large.
            </span>
          </li>
          <li>
            <span>
              <FeatureHeading as="b">Climber:</FeatureHeading> You gain a climb speed of 1.
            </span>
          </li>
          <li>
            <span>
              <FeatureHeading as="b">Hunter:</FeatureHeading> You gain <ToolTip preset="night" />.
            </span>
          </li>
          <li>
            <span>
              <FeatureHeading as="b">Natural Weapons:</FeatureHeading> You have claws, sharp teeth, horns, or
              other means of hurting foes. Your natural melee weapons deal 3
              physical damage.
            </span>
          </li>
          <li>
            <span>
              <FeatureHeading as="b">Scales:</FeatureHeading> Your Guard increases by +1 while unarmored.
            </span>
          </li>
          <li>
            <span>
              <FeatureHeading as="b">Wings:</FeatureHeading> You gain a fly speed of 1. However, your hollow
              bones make you fragile, so your maximum hit points decrease by
              your proficiency bonus.
            </span>
          </li>
          <li>
            <span>
              <FeatureHeading as="b">Venomous:</FeatureHeading> On a critically successful{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              with a natural melee weapon, the target is{" "}
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends).
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    name: "Cambion",
    description: (
      <p>
        When mortals consort with fiends and dabble in dark magic, the lower
        realms influence on the mortal realm deepens, sometimes resulting in
        people born with dark powers.
      </p>
    ),
    size: "Small or medium depending on the cambion’s parents. An cambion born to gnomish parents would likely be small, while one born among humans is likely medium.",
    secondary: (
      <>
        <FeatureHeading as="h6">Infernal Heart</FeatureHeading>
        <p>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to unholy damage.
        </p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Fiend Form"
        actType="Maneuver"
        descriptor="You unleash the power of the lower realms to transform into a fiend."
        frequency="Encounter"
        keywords="Magical"
        duration="Scene ends"
        effect={
          <span>
            You gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your proficiency bonus. When you deal damage from an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>
            , you deal additional damage equal to your tier.
          </span>
        }
      />
    ),
  },
  {
    name: "Dhampir",
    description: (
      <p>
        Dhampirs are rare creatures born out of the union between a vampire and
        mortal. Other dhampirs are created when a mortal is cursed with vampiric
        magic. Dhampirs only possess minor powers of true vampires.
      </p>
    ),
    size: "Small or medium",
    secondary: (
      <>
        <FeatureHeading as="h6">Child of Darkness</FeatureHeading>
        <p>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to necrotic damage.
        </p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Vampiric Bite"
        actType="Action"
        descriptor="You bite down on a living foe, draining their blood, and gaining a surge of vitality."
        frequency="Encounter"
        keywords="Escalation, Melee"
        target={
          <span>
            1 living{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            creature
          </span>
        }
        defense="Guard"
        damage="5 physical damage per your tier"
        effect={
          <span>
            You gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to half the damage dealt (scene ends)
          </span>
        }
      />
    ),
  },
  {
    name: "Drakkin",
    description: (
      <p>
        Proud dragon-like humanoids, drakkins can be a terrifying foe or great
        ally.
      </p>
    ),
    size: "Medium",
    features: (
      <>
        <FeatureHeading as="h5">Draconic Heritage</FeatureHeading>
        <p>
          Choose cold, fire, lightning, or toxic as your draconic heritage. Your
          draconic heritage determines the features you gain from this ancestry.
          For mixed ancestries, you still choose a draconic heritage.
        </p>
      </>
    ),
    secondary: (
      <>
        <FeatureHeading as="h6">Draconic Resistance</FeatureHeading>
        <p>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to the damage type chosen for draconic heritage.
        </p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Drakkin Breath Weapon"
        actType="Action"
        descriptor="Like a dragon, you exhale elemental energy at your foes."
        frequency="Encounter"
        keywords="Escalation"
        target="1d4+1 enemies in your zone"
        defense="Guard"
        damage="3 damage per your tier of the damage type chosen for draconic heritage"
      />
    ),
  },
  {
    name: "Dwarf",
    description: (
      <p>
        Dwarves are an ancient ancestry of Xorik, living in the great mountains.
      </p>
    ),
    size: "Medium",
    secondary: (
      <>
        <FeatureHeading as="h6">Dwarven Constitution</FeatureHeading>
        <p>Your starting hit points increase by your proficiency bonus.</p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Dwarven Resilience"
        actType="Free"
        descriptor="You dig deep and rely on the stubborn toughness of your ancestors."
        frequency="Encounter"
        trigger={
          <span>
            You become <ToolTip preset="shaken" />
          </span>
        }
        effect="Spend a recovery"
      />
    ),
  },
  {
    name: "Elementalkin",
    description: (
      <p>
        In some places, the barrier between the mortal realm and elemental
        realms are thin, resulting in some being born with elemental power.
      </p>
    ),
    size: "Small or medium depending on the elementalkin’s parents. An elementalkin born to gnomish parents would likely be small, while one born among drakkins is likely medium.",
    features: (
      <>
        <FeatureHeading as="h5">Elemental Soul</FeatureHeading>
        <p>
          Choose air, earth, fire, ice, or water as your elemental soul. Your
          elemental soul determines the features you gain from this ancestry.
          For mixed ancestries, you still choose an elemental soul.
        </p>
      </>
    ),
    secondary: (
      <>
        <FeatureHeading as="h6">Elemental Affinity</FeatureHeading>
        <p>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to a damage type depending on your elemental soul: lightning (air),
          fire (fire), or cold (ice). For water, you can breath underwater and
          gain a swim speed of 1. For earth, your starting hit points increase
          by your proficiency bonus.
        </p>
      </>
    ),
    primary: (
      <>
        <FeatureHeading as="h6">Elemental Magic</FeatureHeading>
        <p>
          You learn a battle spell depending on your elemental soul even if you
          don’t know the spell’s magic tradition:{" "}
          <Link
            className="internal-link"
            to="/battle-spells#air-lightning-bolt"
          >
            lightning bolt
          </Link>{" "}
          (air),{" "}
          <Link className="internal-link" to="/battle-spells#earth-stone-armor">
            stone armor
          </Link>{" "}
          (earth),{" "}
          <Link className="internal-link" to="/battle-spells#fire-fireball">
            fireball
          </Link>{" "}
          (fire),{" "}
          <Link className="internal-link" to="/battle-spells#ice-frozen-prison">
            frozen prison
          </Link>{" "}
          (ice), or{" "}
          <Link
            className="internal-link"
            to="/battle-spells#water-crashing-wave"
          >
            crashing wave
          </Link>{" "}
          (water). Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can cast this spell at a spell tier equal to your tier without
          spending mana.
        </p>
      </>
    ),
  },
  {
    name: "Elf",
    description: (
      <p>
        The long lived and nimble elves are outsiders that escaped a calamity on
        their homeworld by traveling to this world.
      </p>
    ),
    size: "Medium",
    features: (
      <>
        <FeatureHeading as="h5">Elven Heritage</FeatureHeading>
        <p>
          Choose whether you are a light elf or dark elf. Light elves are most
          well known to other surface dwellers, and often make wondrous cities
          within nature. Dark elves often live underground in the night lands,
          and have adapted to their subterranean home.
        </p>
      </>
    ),
    secondary: (
      <>
        <FeatureHeading as="h6">Subterranean Sight (Dark Elf Only)</FeatureHeading>
        <p>
          You gain <ToolTip preset="night" />.
        </p>
        <FeatureHeading as="h6">Nimble Steps (Light Elf Only)</FeatureHeading>
        <p>
          When you{" "}
          <Link className="internal-link" to="/combat-abilities#move">
            move
          </Link>
          , you don't trigger reactions.
        </p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Elven Accuracy"
        actType="Free"
        descriptor="Relying on your heightened senses and agility, you strike true."
        frequency="Encounter"
        trigger={
          <span>
            You see the result of your{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>
          </span>
        }
        effect="Reroll the triggering attack roll, and take the higher
                      result"
      />
    ),
  },
  {
    name: "Forgeborn",
    description: (
      <p>
        Forgeborn are sentient constructs that were created to help fight in
        past wars.
      </p>
    ),
    size: "Small or medium, depending on their construction with smaller models made for scouting.",
    secondary: (
      <>
        <FeatureHeading as="h6">Armored Core</FeatureHeading>
        <p>Your Guard increases by +1.</p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Overdrive"
        actType="Free"
        descriptor="You push your constructed body to the limits."
        frequency="Encounter"
        effect={<span>You gain an extra action or maneuver this turn</span>}
      />
    ),
  },
  {
    name: "Giantkin",
    description: (
      <p>
        Giantkins claim the latent powers of giants either from through their
        bloodline, or being blessed by giant magic. Many giantkins have their
        own communities while others live closely with true giants.
      </p>
    ),
    size: "Medium unless you have tall stature.",
    secondary: (
      <>
        <FeatureHeading as="h6">Tall Stature</FeatureHeading>
        <p>
          Your size becomes large. You can still fit into most spaces a medium
          sized creature can, but it's not always comfortable.
        </p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Power of Giants"
        actType="Maneuver"
        descriptor="You call upon the power of giants to grow in stature."
        frequency="Encounter"
        keywords="Magical"
        duration="Scene ends"
        effect={
          <span>
            You gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your proficiency bonus and your size becomes huge
          </span>
        }
      />
    ),
  },
  {
    name: "Gnome",
    description: (
      <p>
        Gnomes originated from the magical green realm, and still retain fae
        magic as well as a supernatural drive for whimsy and novelty.
      </p>
    ),
    size: "Small",
    secondary: (
      <>
        <FeatureHeading as="h6">Faerie Trickery</FeatureHeading>
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/battle-spells#illusion">
            illusion tradition
          </Link>
          .
        </p>
      </>
    ),
    primary: (
      <>
        <FeatureHeading as="h6">Chaotic Whimsy</FeatureHeading>
        <p>
          At the start of a scene, you can choose to roll a d6 for one of the
          following effects:
        </p>
        <ul>
          <li>
            <span>
              <b>1:</b> You immediately teleport up to 1 zone away.
            </span>
          </li>
          <li>
            <span>
              <b>2:</b> Your speeds increase by 1 (scene ends).
            </span>
          </li>
          <li>
            <span>
              <b>3:</b> You gain{" "}
              <Link
                className="internal-link"
                to="/rules/combat#temporary-hit-points"
              >
                temporary hit points
              </Link>{" "}
              equal to your proficiency bonus (scene ends).
            </span>
          </li>
          <li>
            <span>
              <b>4:</b> You gain <Modifier type="f" count="1" /> to your first
              roll in this scene.
            </span>
          </li>
          <li>
            <span>
              <b>5:</b> Your size shrinks to tiny or grows to large (your
              choice) for the scene.
            </span>
          </li>
          <li>
            <span>
              <b>6:</b> You become invisible until after you use an action or
              the scene ends.
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    name: "Goblin",
    description: (
      <p>
        Small people, goblins are survivors, rumored to once have come from the
        green realm along with gnomes. Unlike gnomes, goblins possess a tricky
        gift for getting out of trouble.
      </p>
    ),
    size: "Small",
    secondary: (
      <>
        <FeatureHeading as="h6">Tricksy Eyes</FeatureHeading>
        <p>
          You gain <ToolTip preset="night" />.
        </p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Not Today!"
        actType="Reaction"
        descriptor="As you see an attack coming, you dart away."
        frequency="Encounter"
        trigger={
          <span>
            You see a creature make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against you
          </span>
        }
        effect={
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>
            . If your movement puts you out of range of the triggering attack
            roll, then the roll has no effect on you.
          </span>
        }
      />
    ),
  },
  {
    name: "Halfling",
    description: (
      <p>
        Short humanoids resembling smaller humans, halflings make up for their
        size with luck and bravery to overcome danger.
      </p>
    ),
    size: "Small",
    secondary: (
      <>
        <FeatureHeading as="h6">Resolve</FeatureHeading>
        <p>
          You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome rolls
          </Link>
          .
        </p>
      </>
    ),
    primary: (
      <>
        <FeatureHeading as="h6">Lucky</FeatureHeading>
        <p>
          You start off each game session with an additional{" "}
          <Link className="internal-link" to="/rules/rolling#hero-point">
            hero point
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    name: "Human",
    description: <p>Humans are the most common ancestry in Xorik.</p>,
    size: "Choose small or medium, as humans typically are between 4 to 7 feet tall.",
    secondary: (
      <>
        <FeatureHeading as="h6">Quick Learner</FeatureHeading>
        <p>
          When you make a{" "}
          <Link className="internal-link" to="/rules/skills">
            skill roll
          </Link>{" "}
          with no relevant experience, you still add half your proficiency bonus
          to the roll.
        </p>
      </>
    ),
    primary: (
      <>
        <FeatureHeading as="h6">Ambitious</FeatureHeading>
        <p>You gain a tier 1 class talent or a tier 1 theme talent.</p>
      </>
    ),
  },
  {
    name: "Kobold",
    description: (
      <p>
        Small reptilian humanoids, kobolds make up for their frail bodies with
        cunning tactics and group mentality.
      </p>
    ),
    size: "Small",
    secondary: (
      <>
        <FeatureHeading as="h6">Strength in Numbers</FeatureHeading>
        <p>
          You gain{" "}
          <b>
            +1 <img className="icon" src={fortune} alt="fortune icon" />
          </b>{" "}
          to{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack rolls
          </Link>{" "}
          against targets{" "}
          <Link className="internal-link" to="/rules/combat#engaged">
            engaged
          </Link>{" "}
          to an ally.
        </p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Distracting Cry"
        actType="Maneuver"
        descriptor="With a loud yip from such a small frame, you momentarily catch your foes’ bewildered attention."
        frequency="Encounter"
        keywords="Escalation"
        target="1d4+1 enemies within your zone"
        defense="Spirit"
        critical={
          <span>
            <Link className="internal-link" to="/conditions#vulnerable">
              vulnerable
            </Link>{" "}
            (scene ends)
          </span>
        }
        success={
          <span>
            <Link className="internal-link" to="/conditions#vulnerable">
              vulnerable
            </Link>{" "}
            (next turn ends)
          </span>
        }
      />
    ),
  },
  {
    name: "Lycanblood",
    description: (
      <p>
        Children of lycanthropes often possess minor powers of their cursed
        parents, including animalistic traits. There are many types of
        lycanthropes from werewolves to wererats, so consider what your heritage
        manifests.
      </p>
    ),
    size: "Small or medium",
    secondary: (
      <>
        <FeatureHeading as="h6">Supernatural Predator</FeatureHeading>
        <p>
          You gain{" "}
          <b>
            +1 <img className="icon" src={fortune} alt="fortune icon" />
          </b>{" "}
          to{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack rolls
          </Link>{" "}
          against <ToolTip preset="shaken" /> targets.
        </p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Lycan Form"
        actType="Maneuver"
        descriptor="Your body transforms into an animalistic hybrid form that makes you stronger than normal."
        frequency="Encounter"
        keywords="Magical"
        duration="Scene ends"
        effect={
          <span>
            You gain <ToolTip preset="regen" /> equal to your tier while{" "}
            <ToolTip preset="shaken" />, your natural melee weapons deal 3
            physical damage, and <Modifier type="f" count="1" /> to{" "}
            <Link className="internal-link" to="/combat-abilities#overpower">
              overpower
            </Link>{" "}
            and any{" "}
            <Link className="internal-link" to="/rules/skills">
              skill rolls
            </Link>{" "}
            requiring athleticism.
          </span>
        }
      />
    ),
  },
  {
    name: "Nephilim",
    description: (
      <p>
        When mortals mingle with angels or perform extraordinary good deeds, the
        heavenly realms bestow gifts upon the mortal realm, sometimes resulting
        in people born with angelic powers.
      </p>
    ),
    size: "Small or medium depending on the nephilim's parents. A nephilim born to gnomish parents would likely be small, while one born among drakkins is likely medium.",
    secondary: (
      <>
        <FeatureHeading as="h6">Pure of Heart</FeatureHeading>
        <p>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to holy damage.
        </p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Celestial Form"
        actType="Maneuver"
        descriptor="You unleash the power of the heavens to transform into an angel."
        frequency="Encounter"
        keywords="Magical"
        duration="Scene ends"
        effect={
          <span>
            You gain a fly speed equal to your land speed. When you deal damage
            from an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>
            , you deal additional damage equal to your tier.
          </span>
        }
      />
    ),
  },
  {
    name: "Orc",
    description: (
      <p>
        Orcs are a martial focused people that favor athleticism and
        accomplishments.
      </p>
    ),
    size: "Medium",
    secondary: (
      <>
        <FeatureHeading as="h6">Orcish Fury</FeatureHeading>
        <p>
          When you are <ToolTip preset="shaken" />, you gain{" "}
          <b>
            +1 <img className="icon" src={fortune} alt="fortune icon" />
          </b>{" "}
          to{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack rolls
          </Link>
          .
        </p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Glorious Vigor"
        actType="Maneuver"
        descriptor="You can push your body’s resilience beyond mortal limits."
        frequency="Encounter"
        duration="Scene ends"
        effect={
          <span>
            You gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your <ToolTip preset="shakenVal" />
          </span>
        }
      />
    ),
  },
  {
    name: "Silvan",
    description: (
      <p>
        Deep within forests where the borders between the green realm and mortal
        world are thin, primal magic awakens the plants and trees creating
        silvans. Each silvan is different with some resembling humanoid plants
        while others are more tree-like. Silvans typically guard their natural
        homes or carry a great purpose assigned to them upon their creation.
      </p>
    ),
    size: "Small or medium",
    secondary: (
      <>
        <FeatureHeading as="h6">Regenerative Flora</FeatureHeading>
        <p>You gain an extra recovery.</p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Verdant Reach"
        actType="Free"
        descriptor="You stretch your plant-like limb or vine to reach farther than possible."
        frequency="Encounter"
        duration="End of your turn"
        effect="Whenever you use a range ability with a target, you can increase the range by 1 zone. For a melee ability, you can target anyone within 1 zone."
      />
    ),
  },
  {
    name: "Umbraling",
    description: (
      <p>
        Umbralings are humanoids that have been touched by the shadow realm’s
        ebony power. Some communities of umbralings even live in the dreaded
        realm.
      </p>
    ),
    size: "Small or medium depending on the umbraling’s parents. An umbraling born to gnomish parents would likely be small, while one born among drakkins is likely medium.",
    secondary: (
      <>
        <FeatureHeading as="h6">Dark Sight</FeatureHeading>
        <p>
          You gain <ToolTip preset="night" />.
        </p>
      </>
    ),
    primary: (
      <>
        <FeatureHeading as="h6">Umbral Magic</FeatureHeading>
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/battle-spells#shadow-darkness">
            darkness
          </Link>{" "}
          battle spell even if you don’t know the shadow tradition. Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can cast this spell at a spell tier equal to your tier without
          spending mana.
        </p>
      </>
    ),
  },
  {
    name: "Wight",
    description: (
      <p>
        Undead humanoids that mostly resemble their former living forms. A
        wight’s undeath is fueled by vengeance or a desire to satisfy a purpose
        left unfulfilled during their mortal life.
      </p>
    ),
    size: "Small or medium, as wights are the same size as when they lived.",
    features: (
      <>
        <FeatureHeading as="h5">Undead</FeatureHeading>
        <p>Your creature type becomes undead.</p>
      </>
    ),
    secondary: (
      <>
        <FeatureHeading as="h6">Undead Resilience</FeatureHeading>
        <p>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to necrotic damage.
        </p>
      </>
    ),
    primary: (
      <AbilityCard
        name="Death Mark"
        actType="Maneuver"
        descriptor="You focus your undying rage on a foe, and your purpose becomes to end their life."
        frequency="Encounter"
        keywords="Magical"
        target="1 creature within 1 zone"
        duration="Scene ends or the target dies"
        effect={
          <span>
            When you deal damage from an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against the target, you deal additional damage equal to your tier.
            When the target dies, you gain temporary hit points equal to double
            your proficiency bonus until your next rest.
          </span>
        }
      />
    ),
  },
];

import Monster from "../../../components/Monster";
import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import Modifier from "../../../components/Modifier";

const GiantMonsters = [
  {
    name: "Ogre Warrior",
    tier: "1",
    type: "Giant",
    role: "Bruiser",
    threat: "Standard",
    description:
      "Ogres are the most brutish and dim-witted of giants, with many other giants not even considering ogres as true giants. Ogre warriors are usually led by a cruel warlord. An ogre stands around 10 feet tall.",
    tactics: (
      <span>
        Ogre warriors rush to fight the heroes close up to use their forceful
        greatclub. On each turn, an ogre will also use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Ogre Warrior"
        hp="12"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Large Giant"
        tier="1"
        threat="Standard"
        role="Bruiser"
        basicMelee="4 physical"
        basicRanged="2 physical (3 zones)"
        actions={[
          {
            // basic: true,
            name: "Forceful Greatclub",
            keywords: "melee, weapon",
            target: (
              <span>
                1{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creature
              </span>
            ),
            defense: "Guard",
            damage: "4 physical damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Ogre Thrower",
    tier: "1",
    type: "Giant",
    role: "Artillery",
    threat: "Standard",
    description:
      "Ogres are the most brutish and dim-witted of giants, with many other giants not even considering ogres as true giants. Ogre throwers heft giant spears that they throw at foes to impale them, and are usually led by a cruel warlord. An ogre stands around 10 feet tall.",
    tactics: (
      <span>
        Ogre throwers tend to stay far from heroes to{" "}
        <Link className="internal-link" to="/combat-abilities#aim">
          aim
        </Link>{" "}
        then use thrown spear.
      </span>
    ),
    statBlock: (
      <Monster
        name="Ogre Thrower"
        hp="8"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Large Giant"
        tier="1"
        threat="Standard"
        role="Artillery"
        basicMelee="3 physical"
        basicRanged="3 physical (3 zones)"
        actions={[
          {
            // basic: true,
            name: "Thrown Spear",
            keywords: "range, weapon",
            target: <span>1 creature within 3 zones</span>,
            defense: "Guard",
            damage: "3 physical damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>{" "}
                until the target uses a maneuver to remove the spear
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Ogre Warlord",
    tier: "1",
    type: "Giant",
    role: "Support",
    threat: "Major",
    description:
      "Ogres are the most brutish and dim-witted of giants, with many other giants not even considering ogres as true giants. Ogre warlords lead groups of ogre marauders to pillage and incite violence against others. An ogre stands around 10 feet tall.",
    tactics: (
      <span>
        Ogre warlords prefer to fight near heroes and near their ogre allies so
        they can use brutish command.
      </span>
    ),
    statBlock: (
      <Monster
        name="Ogre Warlord"
        hp="20"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Large Giant"
        tier="1"
        threat="Major"
        role="Support"
        basicMelee="3 physical"
        basicRanged="2 physical (3 zones)"
        traits={[
          {
            name: "Major Monster",
            description: (
              <span>
                Major monsters get two turns per round, but can't take these
                turns in a row. Major monsters also deal half damage on a failed
                attack roll.
              </span>
            ),
          },
        ]}
        actions={[
          {
            // basic: true,
            name: "Jagged Axe",
            keywords: "melee, weapon",
            target: (
              <span>
                1{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creature
              </span>
            ),
            defense: "Guard",
            damage: "3 physical damage",
            success: (
              <span>
                1{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                physical damage
              </span>
            ),
          },
          {
            // basic: true,
            name: "Spear",
            keywords: "range, weapon",
            target: <span>1 creature within 3 zones</span>,
            defense: "Guard",
            damage: "2 physical damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>{" "}
                until the target uses a maneuver to remove the spear
              </span>
            ),
          },
        ]}
        maneuvers={[
          {
            name: "Brutish Command",
            target: "All allies within 1 zone",
            keywords: "range",
            effect: (
              <span>Targets gain an extra maneuver on their next turn</span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Troll",
    tier: "1",
    type: "Giant",
    role: "Bruiser",
    threat: "Major",
    description:
      "Trolls are strange mutations of giants, with true giants believing trolls to be a former kingdom of giants cursed for their greed. Now trolls are tall greenish humanoid monsters consumed with hunger and can only be killed with acid or fire.",
    tactics: (
      <span>
        Trolls prefer to fight near heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Troll"
        hp="24"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Large Giant"
        tier="1"
        threat="Major"
        role="Bruiser"
        vision="night"
        weaknesses="fire, toxic"
        traits={[
          {
            name: "Major Monster",
            description: (
              <span>
                Major monsters get two turns per round, but can't take these
                turns in a row. Major monsters also deal half damage on a failed
                attack roll.
              </span>
            ),
          },
          {
            name: "Troll Regeneration",
            description: (
              <span>
                The troll has <ToolTip preset="regen" /> 2, even while
                unconscious from Undying Troll. When the troll takes fire or
                toxic damage, its regeneration doesn't work on its next turn.
              </span>
            ),
          },
          {
            name: "Undying Troll",
            description: (
              <span>
                If the troll is reduced to 0 hit points by damage other than
                fire or toxic, it instead falls{" "}
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>{" "}
                and unconscious until it regenerates hit points. While
                unconscious this way, the troll can still be targeted by
                abilities that deal fire or toxic damage. If it takes either
                damage type while at 0 hit points, it dies.
              </span>
            ),
          },
        ]}
        basicMelee="4 physical"
        reactions={[
          {
            name: "Angry Thrashing",
            trigger: "The troll takes fire or toxic damage",
            effect: <span>Troll can strike</span>,
          },
        ]}
      />
    ),
  },
  {
    name: "Cyclops Warrior",
    tier: "1",
    type: "Giant",
    role: "Bruiser",
    threat: "Major",
    description:
      "Cyclops once had a great civilization where they discovered the magic of fate and prophecy, but their civilization collapsed long ago. The remaining cyclopes are sad remnants with many having forgotten the great magic they once possessed. Cyclopes stand around 12 feet tall and have only one eye.",
    tactics: (
      <span>
        Cyclops warriors prefer to fight near heroes and use sweep against
        multiple heroes whenever possible along with{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Cyclops Warrior"
        hp="24"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Large Giant"
        tier="1"
        threat="Major"
        role="Bruiser"
        traits={[
          {
            name: "Major Monster",
            description: (
              <span>
                Major monsters get two turns per round, but can't take these
                turns in a row. Major monsters also deal half damage on a failed
                attack roll.
              </span>
            ),
          },
        ]}
        basicMelee="4 physical"
        basicRanged="2 physical (3 zones)"
        actions={[
          {
            // basic: false,
            name: "Sweep",
            keywords: "melee, weapon",
            target: (
              <span>
                2{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creatures
              </span>
            ),
            defense: "Guard",
            damage: "4 physical damage",
          },
        ]}
        reactions={[
          {
            name: "Flash of Divination",
            keywords: "magical, recharge",
            trigger: "The cyclops sees the result of their roll",
            effect: <span>Cyclops can reroll and take the higher result</span>,
          },
        ]}
      />
    ),
  },
  {
    name: "Oni",
    tier: "1",
    type: "Giant",
    role: "Disabler",
    threat: "Boss",
    description:
      "Ogres are the most brutish and dim-witted of giants, with many other giants not even considering ogres as true giants. Oni are ogres with demonic blood either through a demonic parent, fell experimentations, or ogres that have made pacts with demons. Like ogres, onis stand tall but possess cunning and magic that their simple kin lack. Onis are rare, but either prefer to strike out on their own to cause mischief while other onis lead ogres.",
    tactics: (
      <span>
        Oni like to rush the heroes to use demonic chill. On each turn, the oni
        uses one of its actions and prefers to use shadows embrace to keep the
        heroes guessing its location.
      </span>
    ),
    statBlock: (
      <Monster
        name="Oni"
        hp="60"
        evn="11"
        mgt="13"
        res="11"
        pb="2"
        type="Large Giant"
        tier="1"
        threat="Boss"
        role="Disabler"
        vision="night"
        resistances="unholy"
        basicMelee="5 physical"
        weaknesses="holy"
        traits={[
          {
            name: "Boss Monster",
            description: (
              <span>
                Boss monsters get two turns per round, but can't take these
                turns in a row. At the end of a boss monster's turn, they can
                take direct damage equal to double their proficiency bonus to
                end one effect affecting them. Boss monsters also deal half
                damage on a failed attack roll.
              </span>
            ),
          },
        ]}
        actions={[
          {
            // basic: true,
            name: "Cursed Falchion",
            keywords: "melee, weapon",
            target: (
              <span>
                1{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creature
              </span>
            ),
            defense: "Guard",
            damage: "5 physical damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
          {
            // basic: false,
            name: "Dark Curse",
            keywords: "magical, range",
            target: <span>1 creature within 3 zones</span>,
            defense: "Spirit",
            damage: "4 unholy damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
          {
            // basic: false,
            name: "Demonic Chill",
            keywords: "magical, recharge",
            target: <span>1d4+1 enemies within the oni's zone</span>,
            defense: "Guard",
            damage: "5 cold damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
        ]}
        maneuvers={[
          {
            name: "Shadows Embrace",
            keywords: "magical",
            effect: (
              <span>
                Oni becomes{" "}
                <Link className="internal-link" to="/rules/combat#stealth">
                  invisible
                </Link>{" "}
                (next turn ends), but this invisibility ends early if the oni
                uses a hostile ability
              </span>
            ),
          },
        ]}
        bossActions={[
          {
            name: "Fear My Power",
            round: "1",
            keywords: "magical, range",
            target: <span>All enemies within 1 zone</span>,
            defense: "Spirit",
            critical: "hindered (overcome ends)",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
          {
            name: "Demonic Control",
            round: "3",
            keywords: "magical, range",
            target: <span>1 creature within 2 zones</span>,
            defense: "Spirit",
            critical: (
              <span>Oni controls the target's turns (overcome ends)</span>
            ),
            success: <span>Oni controls the target's next turn</span>,
            partial: (
              <span>
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
          {
            name: "Hellfire Blade",
            round: "5",
            keywords: "magical",
            duration: "Scene ends",
            effect:
              "The oni's cursed falchion lights with hellfire. Cursed Falchion and the oni's basic melee strike now deal 7 unholy damage.",
          },
        ]}
      />
    ),
  },
  {
    name: "Troll Minion",
    tier: "2",
    type: "Giant",
    role: "",
    threat: "Minion",
    description:
      "Trolls are strange mutations of giants, with true giants believing trolls to be a former kingdom of giants cursed for their greed. Now trolls are tall greenish humanoid monsters consumed with hunger and can only be killed with acid or fire.",
    tactics: (
      <span>
        Troll minions prefer to fight near heroes, using a maneuver to get close
        or a{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        when in reach.
      </span>
    ),
    statBlock: (
      <Monster
        name="Troll Minion"
        hp="4"
        evn="14"
        mgt="17"
        res="12"
        pb="4"
        type="Large Giant"
        tier="2"
        threat="Minion"
        role=""
        vision="night"
        weaknesses="fire, toxic"
        basicMelee="2 physical"
        traits={[
          {
            name: "Troll Regeneration",
            description: (
              <span>
                The troll has <ToolTip preset="regen" /> 4, even while
                unconscious from Undying Troll. When the troll takes fire or
                toxic damage, its regeneration doesn't work on its next turn.
              </span>
            ),
          },
          {
            name: "Undying Troll",
            description: (
              <span>
                If the troll is reduced to 0 hit points by damage other than
                fire or toxic, it instead falls{" "}
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>{" "}
                and unconscious until it regenerates hit points. While
                unconscious this way, the troll can still be targeted by
                abilities that deal fire or toxic damage. If it takes either
                damage type while at 0 hit points, it dies.
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Dire Troll",
    tier: "2",
    type: "Giant",
    role: "Bruiser",
    threat: "Major",
    description:
      "Trolls are strange mutations of giants, with true giants believing trolls to be a former kingdom of giants cursed for their greed. Now trolls are tall greenish humanoid monsters consumed with hunger and can only be killed with acid or fire. Dire trolls are rare further mutations of trolls as they are twice as large and have a gruesome habit of eating their prey whole.",
    tactics: (
      <span>
        Dire trolls prefer to fight near heroes to use bite and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Dire Troll"
        hp="60"
        evn="14"
        mgt="17"
        res="12"
        pb="4"
        type="Huge Giant"
        tier="2"
        threat="Major"
        role="Bruiser"
        vision="night"
        weaknesses="fire, toxic"
        traits={[
          {
            name: "Major Monster",
            description: (
              <span>
                Major monsters get two turns per round, but can't take these
                turns in a row. Major monsters also deal half damage on a failed
                attack roll.
              </span>
            ),
          },
          {
            name: "Troll Regeneration",
            description: (
              <span>
                The troll has <ToolTip preset="regen" /> 4, even while
                unconscious from Undying Troll. When the troll takes fire or
                toxic damage, its regeneration doesn't work on its next turn.
              </span>
            ),
          },
          {
            name: "Undying Troll",
            description: (
              <span>
                If the troll is reduced to 0 hit points by damage other than
                fire or toxic, it instead falls{" "}
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>{" "}
                and unconscious until it regenerates hit points. While
                unconscious this way, the troll can still be targeted by
                abilities that deal fire or toxic damage. If it takes either
                damage type while at 0 hit points, it dies.
              </span>
            ),
          },
        ]}
        basicMelee="8 physical"
        actions={[
          {
            // basic: false,
            name: "Bite",
            keywords: "melee, weapon",
            target: (
              <span>
                1{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creature
              </span>
            ),
            defense: "Guard",
            damage: "8 physical damage",
            success: (
              <span>
                If Large or smaller, the target gets swallowed by the troll.
                While swallowed, the target is{" "}
                <Link className="internal-link" to="/rules/combat#stealth">
                  blinded
                </Link>
                ,{" "}
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>
                , and takes 2{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                toxic damage. If a swallowed creature deals 8 or more damage to
                the troll on a single turn, the troll throws up the target. All
                swallowed creatures are freed when the troll is reduced to 0 hit
                points.
              </span>
            ),
          },
        ]}
        reactions={[
          {
            name: "Angry Thrashing",
            trigger: "The troll takes fire or toxic damage",
            effect: <span>Troll can strike</span>,
          },
        ]}
      />
    ),
  },
  {
    name: "Troll Warchief",
    tier: "2",
    type: "Giant",
    role: "Support",
    threat: "Major",
    description:
      "Trolls are strange mutations of giants, with true giants believing trolls to be a former kingdom of giants cursed for their greed. Now trolls are tall greenish humanoid monsters consumed with hunger and can only be killed with acid or fire. Troll Warchiefs are brutish leaders that organize trolls to become a force of terror for smaller settlements.",
    tactics: (
      <span>
        Troll Warchiefs prefer to fight near heroes to use a melee strike and
        intimidating roar as a maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Troll Warchief"
        hp="52"
        evn="14"
        mgt="17"
        res="12"
        pb="4"
        type="Huge Giant"
        tier="2"
        threat="Major"
        role="Support"
        vision="night"
        weaknesses="fire, toxic"
        traits={[
          {
            name: "Major Monster",
            description: (
              <span>
                Major monsters get two turns per round, but can't take these
                turns in a row. Major monsters also deal half damage on a failed
                attack roll.
              </span>
            ),
          },
          {
            name: "Troll Regeneration",
            description: (
              <span>
                The troll has <ToolTip preset="regen" /> 4, even while
                unconscious from Undying Troll. When the troll takes fire or
                toxic damage, its regeneration doesn't work on its next turn.
              </span>
            ),
          },
          {
            name: "Undying Troll",
            description: (
              <span>
                If the troll is reduced to 0 hit points by damage other than
                fire or toxic, it instead falls{" "}
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>{" "}
                and unconscious until it regenerates hit points. While
                unconscious this way, the troll can still be targeted by
                abilities that deal fire or toxic damage. If it takes either
                damage type while at 0 hit points, it dies.
              </span>
            ),
          },
        ]}
        basicMelee="6 physical"
        basicRanged="4 physical (3 zones)"
        maneuvers={[
          {
            name: "Intimidating Roar",
            target: "All enemies within the troll warchief's zone",
            defense: "Spirit",
            critical: "hindered (overcome ends)",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends)
              </span>
            ),
            effect: (
              <span>
                All allies within the warchief's zone gain an extra maneuver on
                their next turn
              </span>
            ),
          },
        ]}
        reactions={[
          {
            name: "Angry Thrashing",
            trigger: "The troll takes fire or toxic damage",
            effect: <span>Troll can strike</span>,
          },
        ]}
      />
    ),
  },
  {
    name: "Fire Giant",
    tier: "2",
    type: "Giant",
    role: "Bruiser",
    threat: "Standard",
    description:
      "Fire giants are true giants that live near volcanoes and elemental rifts to the fire realm. Fire giants focus on forging great weapons with their innate fire magic as well as training to become great warriors. A fire giant stands nearly 20 feet tall with well forged armor and giant swords.",
    tactics: (
      <span>
        Fire giants prefer to fight near heroes to inflame weapon then use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or cleave against multiple heroes.
      </span>
    ),
    statBlock: (
      <Monster
        name="Fire Giant"
        hp="30"
        evn="14"
        mgt="17"
        res="12"
        pb="4"
        type="Huge Giant"
        tier="2"
        threat="Standard"
        role="Bruiser"
        resistances="fire"
        weaknesses="cold"
        basicMelee="8 physical"
        basicRanged="4 fire (3 zones)"
        actions={[
          {
            // basic: false,
            name: "Cleave",
            keywords: "melee, weapon",
            target: (
              <span>
                2{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creatures
              </span>
            ),
            defense: "Guard",
            damage: "8 physical damage",
          },
        ]}
        maneuvers={[
          {
            name: "Inflame Weapon",
            keywords: "magical",
            duration: "Until the fire giant's current turn ends",
            effect: (
              <span>
                The fire giant's melee strike and cleave now deal 10 fire damage
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Fire Giant Pyromancer",
    tier: "2",
    type: "Giant",
    role: "Artillery",
    threat: "Standard",
    description:
      "Fire giants are true giants that live near volcanoes and elemental rifts to the fire realm. Fire giants focus on forging great weapons with their innate fire magic as well as training to become great warriors. A fire giant pyromancer stands nearly 20 feet tall with well forged armor and channels fire magic.",
    tactics: (
      <span>
        Fire giant pyromancers prefer to fight far from heroes and always start
        a fight with volcanic burst against multiple heroes.
      </span>
    ),
    statBlock: (
      <Monster
        name="Fire Giant Pyromancer"
        hp="22"
        evn="12"
        mgt="17"
        res="14"
        pb="4"
        type="Huge Giant"
        tier="2"
        threat="Standard"
        role="Artillery"
        resistances="fire"
        weaknesses="cold"
        basicMelee="6 physical"
        basicRanged="6 fire (3 zones)"
        actions={[
          {
            // basic: true,
            name: "Throw Flame",
            keywords: "magical, range",
            target: <span>1 creature within 3 zones</span>,
            defense: "Guard",
            damage: "6 fire damage",
            success: (
              <span>
                2{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                fire damage
              </span>
            ),
          },
          {
            // basic: false,
            name: "Volcanic Burst",
            keywords: "magical, range, recharge",
            target: <span>All creatures in 1 zone within 3 zones</span>,
            defense: "Guard",
            damage: "8 fire damage",
            success: (
              <span>
                2{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                fire damage
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Frost Giant",
    tier: "2",
    type: "Giant",
    role: "Bruiser",
    threat: "Standard",
    description:
      "Frost giants are true giants that live in the coldest regions of the world. Frost giants fight for survival from other apex predators that thrive in the tundras. A Frost giant stands nearly 20 feet tall with makeshift armor and giant axes.",
    tactics: (
      <span>
        Frost giants prefer to fight near heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        , then use ice breath if available. On other turns, frost giants use a
        melee strike or cleave against multiple heroes.
      </span>
    ),
    statBlock: (
      <Monster
        name="Frost Giant"
        hp="30"
        evn="14"
        mgt="17"
        res="12"
        pb="4"
        type="Huge Giant"
        tier="2"
        threat="Standard"
        role="Bruiser"
        resistances="cold"
        weaknesses="fire"
        basicMelee="8 physical"
        basicRanged="4 cold (3 zones)"
        actions={[
          {
            // basic: false,
            name: "Cleave",
            keywords: "melee, weapon",
            target: (
              <span>
                2{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creatures
              </span>
            ),
            defense: "Guard",
            damage: "8 physical damage",
          },
          {
            // basic: false,
            name: "Ice Breath",
            keywords: "magical, recharge",
            target: <span>1d4+1 enemies within the giant's zone</span>,
            defense: "Guard",
            damage: "6 cold damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Frost Giant Cryomancer",
    tier: "2",
    type: "Giant",
    role: "Disabler",
    threat: "Standard",
    description:
      "Frost giants are true giants that live in the coldest regions of the world. Frost giants fight for survival from other apex predators that thrive in the tundras. A frost giant cryomancer stands nearly 20 feet tall with mystic robes and commands powerful ice magic.",
    tactics: (
      <span>
        Frost giant cryomancers prefer to fight from afar to use{" "}
        <Link className="internal-link" to="/combat-abilities#aim">
          aim
        </Link>{" "}
        then ice spike or winter's chill if available.
      </span>
    ),
    statBlock: (
      <Monster
        name="Frost Giant Cryomancer"
        hp="26"
        evn="12"
        mgt="17"
        res="14"
        pb="4"
        type="Huge Giant"
        tier="2"
        threat="Standard"
        role="Disabler"
        resistances="cold"
        weaknesses="fire"
        basicMelee="6 physical"
        basicRanged="4 cold (3 zones)"
        actions={[
          {
            // basic: true,
            name: "Freezing Mace",
            keywords: "melee, weapon",
            target: (
              <span>
                1{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creature
              </span>
            ),
            defense: "Guard",
            damage: "6 physical damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
          {
            // basic: false,
            name: "Ice Spike",
            keywords: "magical, range",
            target: <span>1 creature within 3 zones</span>,
            defense: "Guard",
            damage: "4 cold damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
          {
            // basic: false,
            name: "Winter's Chill",
            keywords: "magical, range, recharge",
            target: <span>All creatures in 1 zone within 3 zones</span>,
            defense: "Guard",
            damage: "6 cold damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (next turn ends)
              </span>
            ),
            effect: (
              <span>
                The zone becomes a{" "}
                <Link className="internal-link" to="/rules/combat#zone-types">
                  difficult zone
                </Link>{" "}
                for the scene that doesn't affect frost giants.
              </span>
            ),
          },
        ]}
        reactions={[
          {
            name: "Freeze Feet",
            keywords: "magical, range",
            trigger: (
              <span>
                The frost giant cryomancer sees a creature use{" "}
                <Link className="internal-link" to="/combat-abilities#move">
                  move
                </Link>{" "}
                within 1 zone
              </span>
            ),
            defense: "Guard",
            critical: "Same as a success, but the duration is (overcome ends)",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>{" "}
                (next turn ends), and the triggering movement ends.
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Mountain Giant",
    tier: "2",
    type: "Giant",
    role: "Tank",
    threat: "Standard",
    description:
      "Mountain giants are true giants that live in the highest reaches of the world within beautifully made stone fortresses created by their geomancers. Mountain giants rarely interact with other mortals but sometimes demand fealty from lesser settlements that live near their mountain. A mountain giant stands nearly 25 feet tall with iron armor and giant hammer.",
    tactics: (
      <span>
        Mountain giants prefer to fight near heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>
        , then use maul or sweep against multiple heroes.
      </span>
    ),
    statBlock: (
      <Monster
        name="Mountain Giant"
        hp="30"
        evn="16"
        mgt="17"
        res="12"
        pb="4"
        type="Huge Giant"
        tier="2"
        threat="Standard"
        role="Tank"
        basicMelee="6 physical"
        basicRanged="4 physical (3 zones)"
        actions={[
          {
            // basic: true,
            name: "Maul",
            keywords: "melee, weapon",
            target: (
              <span>
                1{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creature
              </span>
            ),
            defense: "Guard",
            damage: "6 physical damage",
            success: (
              <span>
                <span>
                  <Link className="internal-link" to="/conditions#prone">
                    prone
                  </Link>
                </span>
              </span>
            ),
          },

          {
            // basic: false,
            name: "Sweep",
            keywords: "melee, weapon",
            target: (
              <span>
                2{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creatures
              </span>
            ),
            defense: "Guard",
            damage: "6 physical damage",
            success: (
              <span>
                <span>
                  <Link className="internal-link" to="/conditions#prone">
                    prone
                  </Link>
                </span>
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Mountain Giant Geomancer",
    tier: "2",
    type: "Giant",
    role: "Support",
    threat: "Standard",
    description:
      "Mountain giants are true giants that live in the highest reaches of the world within beautifully made stone fortresses created by their geomancers. Mountain giants rarely interact with other mortals but sometimes demand fealty from lesser settlements that live near their mountain. A mountain giant geomancer stands nearly 25 feet tall with ceremonial robes and commands powerful earth magic.",
    tactics: (
      <span>
        Mountain giant geomancers prefer to fight far from heroes to use ranged
        strike and toughness of the mountains. They stay near allies to trigger
        stone shield.
      </span>
    ),
    statBlock: (
      <Monster
        name="Mountain Giant Geomancer"
        hp="26"
        evn="12"
        mgt="17"
        res="14"
        pb="4"
        type="Huge Giant"
        tier="2"
        threat="Standard"
        role="Support"
        basicMelee="6 physical"
        basicRanged="4 physical (3 zones)"
        maneuvers={[
          {
            name: "Toughness of the Mountains",
            target: "1 creature within 1 zone",
            keywords: "magical, range",
            effect: (
              <span>
                Target gains 4{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#temporary-hit-points"
                >
                  temporary hit points
                </Link>{" "}
                (scene ends)
              </span>
            ),
          },
        ]}
        reactions={[
          {
            name: "Stone Shield",
            trigger:
              "Mountain giant geomancer sees an attack roll made against a creature within 1 zone",
            keywords: "magical, range",
            effect: (
              <span>
                The triggering attack roll takes{" "}
                <Modifier type="mf" count="1" /> against the protected creature
                only, and then the stone shield shatters. If the attacker is
                engaged to the protected creature, they take 4 physical damage.
              </span>
            ),
          },
        ]}
      />
    ),
  },
];

export default GiantMonsters;

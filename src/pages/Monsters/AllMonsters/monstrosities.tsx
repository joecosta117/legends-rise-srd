import Monster from "../../../components/Monster";
import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import Modifier from "../../../components/Modifier";

const MonstrosityMonsters = [
  {
    name: "Basilisk",
    tier: "1",
    type: "Monstrosity",
    role: "Disabler",
    threat: "Major",
    description:
      "Basilisks are giant, magical snakes whose gaze can petrify their victims before eating them. These terrifying monstrosities have ended the lives of many overly brazen adventurers that underestimate the dangerous monster.",
    tactics: (
      <span>
        Basilisks prefer to fight near heroes to use venomous bite, and use
        paralyzing gaze every turn.
      </span>
    ),
    statBlock: (
      <Monster
        name="Basilisk"
        hp="20"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Large Monstrosity"
        tier="1"
        threat="Major"
        role="Disabler"
        basicMelee="3 physical"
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
            name: "Venomous Bite",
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
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
        ]}
        maneuvers={[
          {
            // basic: false,
            name: "Paralyzing Gaze",
            keywords: "magical, range",
            target: <span>1 creature within 1 zone</span>,
            defense: "Guard",
            critical: <span>dazed (overcome ends)</span>,
            success: (
              <span>
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (next turn ends) or dazed (overcome ends) if they're already
                dazed by this ability or paralyzing glance
              </span>
            ),
            effect: (
              <span>
                When a creature fails an overcome roll to end the dazed
                condition inflicted by Paralyzing Gaze, they become permanently
                petrified, transforming into stone and unable to act. A
                petrified creature can be doused in fresh basilisk blood to be
                restored to normal.
              </span>
            ),
          },
        ]}
        reactions={[
          {
            name: "Paralyzing Glance",
            keywords: "magical, range",
            trigger:
              "A creature starts their turn within 1 zone of the basilisk that the basilisk can see",
            defense: "Guard",
            success: (
              <span>
                {" "}
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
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
    name: "Medusa",
    tier: "1",
    type: "Monstrosity",
    role: "Disabler",
    threat: "Boss",
    description:
      "Medusas are humans with snakes for hair and their gaze turns anyone into stone. Legend says medusas were cursed by the gods for their vanity, and now medusas hate all other mortals.",
    tactics: (
      <span>
        Medusas prefer to fight close enough to heroes for them to be in range
        of petrifying gaze and each turn use petrifying glance.
      </span>
    ),
    statBlock: (
      <Monster
        name="Medusa"
        hp="60"
        evn="10"
        mgt="11"
        res="12"
        pb="2"
        type="Medium Monstrosity"
        tier="1"
        threat="Boss"
        role="Disabler"
        resistances="toxic"
        basicMelee="5 physical"
        basicRanged="4 physical (3 zones)"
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
          {
            name: "Petrifying Gaze",
            description: (
              <span>
                Once per turn, when a creature enters or starts their turn in
                the medusa's zone, the medusa can use Petrifying Glance against
                that creature as a free action.
              </span>
            ),
          },
        ]}
        actions={[
          {
            // basic: true,
            name: "Snake Fangs",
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
            // basic: true,
            name: "Poison Bow",
            keywords: "range, weapon",
            target: <span>1 creature within 3 zones</span>,
            defense: "Guard",
            damage: "4 physical damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
        ]}
        maneuvers={[
          {
            // basic: false,
            name: "Petrifying Glance",
            keywords: "magical, range",
            target: <span>1 creature within 1 zone</span>,
            defense: "Guard",
            critical: <span>dazed (overcome ends)</span>,
            success: (
              <span>
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (next turn ends) or dazed (overcome ends) if they're already
                dazed by this ability
              </span>
            ),
            effect: (
              <span>
                When a creature fails an overcome roll to end the dazed
                condition inflicted by Petrifying Glance, they become
                permanently petrified, transforming into stone and unable to
                act. A petrified creature can be doused in fresh medusa blood to
                be restored to normal.
              </span>
            ),
          },
        ]}
        bossActions={[
          {
            name: "Spit Venom",
            target: "All creatures in 1 zone within 3 zones",
            keywords: "range",
            round: "1",
            defense: "Guard",
            damage: "5 toxic damage",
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
            name: "Animate Statues",
            keywords: "magical, range",
            round: "3",
            duration: "Scene ends",
            effect:
              "Medusa animates 4 statues of her previous victims (see below statblock) within 2 zones",
          },
          {
            name: "Expand Gaze",
            round: "5",
            duration: "Scene ends",
            effect:
              "Petrifying Gaze now triggers when a creature enters or starts their turn within 1 zone of the medusa.",
          },
        ]}
      />
    ),
    secondaryMonster: (
      <Monster
        name="Animated Statue"
        hp="2"
        evn="12"
        mgt="11"
        res="10"
        pb="2"
        type="Medium Construct"
        tier="1"
        threat="Minion"
        role=""
        basicMelee="1 physical"
      />
    ),
  },
  {
    name: "Harpy",
    tier: "1",
    type: "Monstrosity",
    role: "Skirmisher",
    threat: "Standard",
    description:
      "Harpies are human looking creatures with black feathered wings. Their enchanted voices can lure the foolish into their clutches where they are killed and eaten.",
    tactics: (
      <span>
        Harpies prefer to fight near heroes to use harpy's song to lure heroes
        close before using{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        .
      </span>
    ),
    statBlock: (
      <Monster
        name="Harpy"
        hp="10"
        evn="12"
        mgt="11"
        res="10"
        pb="2"
        type="Medium Monstrosity"
        tier="1"
        threat="Standard"
        role="Skirmisher"
        speeds="fly 1"
        basicMelee="4 physical"
        actions={[
          {
            // basic: true,
            name: "Harpy's Song",
            keywords: "magical, range",
            target: <span>1 creature within 3 zones</span>,
            defense: "Spirit",
            partial: (
              <span>
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends)
              </span>
            ),
            success: (
              <span>
                The target is pulled up to 1 zone toward the harpy and can't use
                hostile abilities against the harpy (next turn ends). The effect
                preventing hostile abilities ends early if the harpy uses a
                hostile ability against the target.
              </span>
            ),
            critical:
              "Same as a success, but the target can't use hostile abilities against the harpy (overcome ends)",
          },
        ]}
      />
    ),
  },
  {
    name: "Chimera",
    tier: "1",
    type: "Monstrosity",
    role: "Bruiser",
    threat: "Boss",
    description:
      "Chimeras are magical abominations created as arcane experiments by fusing a lion, young dragon, and goat together into one body. Although the fusion works, the chimera's mind is filled with endless anger as multiple minds fight for control while raging at their predicament.",
    tactics: (
      <span>
        Chimeras prefer to fight close enough to heroes for them to use dragon
        breath or{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>
        , and then use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Chimera"
        hp="72"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Large Monstrosity"
        tier="1"
        threat="Boss"
        role="Bruiser"
        vision="night"
        speeds="fly 1"
        basicMelee="6 physical"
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
            // basic: false,
            name: "Dragon Breath",
            keywords: "recharge",
            target: <span>1d4+1 enemies in the chimera's zone</span>,
            defense: "Guard",
            damage: "5 fire damage",
          },
        ]}
        reactions={[
          {
            // basic: false,
            name: "Tail Lash",
            trigger: (
              <span>
                The chimera sees a creature{" "}
                <Link className="internal-link" to="/combat-abilities#move">
                  move
                </Link>
                , or use a range or magical ability within its zone
              </span>
            ),
            effect:
              "The chimera can strike the triggering creature even if they aren't engaged to the chimera",
          },
        ]}
        bossActions={[
          {
            name: "Ram Charge",
            round: "1",
            effect: (
              <span>
                The chimera uses{" "}
                <Link className="internal-link" to="/combat-abilities#charge">
                  charge
                </Link>
                , but can{" "}
                <Link className="internal-link" to="/combat-abilities#move">
                  move
                </Link>{" "}
                twice. On a successful strike, the target is knocked{" "}
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>
                .
              </span>
            ),
          },
          {
            name: "Lion Roar",
            keywords: "magical, range",
            round: "3",
            defense: "Spirit",
            target: "All enemies within the chimera's zone",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends)
              </span>
            ),
            critical: <span>hindered (overcome ends)</span>,
          },
          {
            name: "Thrash",
            round: "5",
            effect: "The chimera can move then strike against 1d4+1 creatures.",
          },
        ]}
      />
    ),
  },
  {
    name: "Spiderling",
    tier: "1",
    type: "Monstrosity",
    role: "Bruiser",
    threat: "Standard",
    description:
      "Spiderlings are horrifying creatures that resemble a humanoid top half with a spider bottom half. They are cursed creatures that hate mortals and actively hunt those that live an uncursed life. Some spiderlings shun their anger and form small communities deep in the nightlands to mind their own business.",
    tactics: (
      <span>
        Spiderlings prefer to fight near heroes to{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        but can also use web to stop fleeing creatures.
      </span>
    ),
    statBlock: (
      <Monster
        name="Spiderling"
        hp="12"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Large Monstrosity"
        tier="1"
        threat="Standard"
        role="Bruiser"
        speeds="climb 1"
        vision="night"
        basicMelee="4 physical"
        actions={[
          {
            // basic: true,
            name: "Web",
            keywords: "range, weapon",
            target: <span>1 creature within 3 zones</span>,
            defense: "Guard",
            damage: "2 physical damage",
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
    name: "Griffon",
    tier: "1",
    type: "Monstrosity",
    role: "Skirmisher",
    threat: "Standard",
    description:
      "Griffons are regal beasts that resemble a cross between an eagle and lion. Griffons are terrifying hunters and quick to anger if disrespected.",
    tactics: (
      <span>
        Griffons prefer to fight near heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        or griffon shriek if available, and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Griffon"
        hp="10"
        evn="12"
        mgt="13"
        res="10"
        pb="2"
        type="Large Monstrosity"
        tier="1"
        threat="Standard"
        role="Skirmisher"
        speeds="fly 1"
        vision="night"
        basicMelee="4 physical"
        actions={[
          {
            // basic: false,
            name: "Griffon Shriek",
            keywords: "recharge",
            target: <span>All enemies within the griffon's zone</span>,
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
        ]}
      />
    ),
  },
  {
    name: "Minotaur Exile",
    tier: "1",
    type: "Monstrosity",
    role: "Bruiser",
    threat: "Standard",
    description:
      "Minotaurs are a proud people that look like humanoid bulls. However, some minotaurs are exiled to live in mazes as punishment for crimes which drives these minotaurs to become mad tormentors of other mortals.",
    tactics: (
      <span>
        Minotaur exiles prefer to fight near heroes by moving towards them with
        minotaur's charge, and use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Minotaur Exile"
        hp="12"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Large Monstrosity"
        tier="1"
        threat="Standard"
        role="Bruiser"
        basicMelee="4 physical"
        actions={[
          {
            // basic: false,
            name: "Minotaur's Charge",
            effect: (
              <span>
                Minotaur uses{" "}
                <Link className="internal-link" to="/combat-abilities#charge">
                  charge
                </Link>
                , and on a success or higher attack roll, the target is knocked{" "}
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
    name: "Hydra",
    tier: "1",
    type: "Monstrosity",
    role: "Bruiser",
    threat: "Boss",
    description:
      "Hydras are legendary monsters known for their many heads and being nearly impossible to kill. Hydras are often used by powerful entities as guardians to ancient sites much like a human would have a guard dog.",
    tactics: (
      <span>
        Hydras prefer to fight close enough to heroes to use frenzy, and each
        turn use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Hydra"
        hp="72"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Huge Monstrosity"
        tier="1"
        threat="Boss"
        role="Bruiser"
        vision="night"
        basicMelee="6 physical"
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
          {
            name: "Hydra Regeneration",
            description: (
              <span>
                The hydra begins each encounter with five heads and has{" "}
                <ToolTip preset="regen" /> 3. When the hydra takes fire or toxic
                damage, its regeneration doesn't work on its next turn. When the
                hydra takes 5 or more damage in a single turn, it loses one head
                if it has any remaining. When the hydra regenerates, if it has
                lost at least one head since it last regenerated (or since the
                encounter began if it has not regenerated yet), it grows two
                heads. There is no maximum number of heads.
              </span>
            ),
          },
        ]}
        actions={[
          {
            // basic: false,
            name: "Frenzy",
            keywords: "melee, weapon",
            target: (
              <span>
                1 different{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creature per remaining head
              </span>
            ),
            defense: "Guard",
            damage: "6 physical damage",
          },
        ]}
        bossActions={[
          {
            name: "Hydra Roar",
            target: "All enemies",
            keywords: "range",
            round: "1",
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
            name: "Frenzy",
            round: "3",
            target: "Each enemy within the hydra's zone",
            effect: "Hydra uses strike against each target.",
          },
          {
            name: "Hydra Rage",
            round: "5",
            duration: "Scene ends",
            effect:
              "Hydra gains +1 fortune on all attack rolls and immediately ends all conditions on itself.",
          },
        ]}
      />
    ),
  },
  {
    name: "Serpentfolk Whisper",
    tier: "1",
    type: "Monstrosity",
    role: "Disabler",
    threat: "Standard",
    description:
      "Serpentfolk were once humans but have been mutated into snake like humanoids by worshipping a vile snake god. Zealous followers of their evil deity, serpentfolk expand their ranks by spreading the faith while secretly undermining civilizations to prepare for serpentfolk to once rule the lands. Serpentfolk whispers are the most human looking of serpentfolks, which makes them the perfect spy and propaganda spreaders.",
    tactics: (
      <span>
        Serpentfolk whispers prefer to fight near heroes but use confusing
        whisper to turn heroes against each other.
      </span>
    ),
    statBlock: (
      <Monster
        name="Serpentfolk Whisper"
        hp="10"
        evn="10"
        mgt="11"
        res="12"
        resistances="toxic"
        pb="2"
        type="Medium Monstrosity"
        tier="1"
        threat="Standard"
        role="Disabler"
        vision="night"
        basicMelee="3 physical"
        actions={[
          {
            // basic: true,
            name: "Poisoned Dagger",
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
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
          {
            // basic: false,
            name: "Confusing Whisper",
            keywords: "magical, range",
            target: <span>1 creature within 2 zones</span>,
            defense: "Spirit",
            damage: "2 psychic damage",
            success: (
              <span>
                Target must use a reaction to{" "}
                <Link className="internal-link" to="/combat-abilities#charge">
                  charge
                </Link>
                ,{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>
                , or use a tier 0 battle spell against their closest ally. If
                the target has no reaction available or cannot attack an ally,
                they instead take 2 additional psychic damage.
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Serpentfolk Priest",
    tier: "1",
    type: "Monstrosity",
    role: "Support",
    threat: "Major",
    description:
      "Serpentfolk were once humans but have been mutated into snake like humanoids by worshipping a vile snake god. Zealous followers of their evil deity, serpentfolk expand their ranks by spreading the faith while secretly undermining civilizations to prepare for serpentfolk to once rule the lands. Serpentfolk priests are humanoid creatures with snake heads that espouse the vile beliefs of their snake god.",
    tactics: (
      <span>
        Serpentfolk priests prefer to fight near heroes to use profane bite, and
        always use serpent's blessing.
      </span>
    ),
    statBlock: (
      <Monster
        name="Serpentfolk Priest"
        hp="20"
        evn="10"
        mgt="11"
        res="12"
        pb="2"
        type="Medium Monstrosity"
        tier="1"
        threat="Major"
        role="Support"
        vision="night"
        resistances="toxic"
        basicMelee="3 physical"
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
            name: "Profane Bite",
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
            success: <span>Gains weakness to all damage (next turn ends)</span>,
          },
        ]}
        maneuvers={[
          {
            name: "Serpent's Blessing",
            keywords: "magical, range",
            target: "1 creature within 1 zone",
            effect:
              "Target heals 2 and venom sprays around them, dealing 1 toxic damage to all engaged enemies.",
          },
        ]}
      />
    ),
  },
  {
    name: "Serpentfolk Abomination",
    tier: "1",
    type: "Monstrosity",
    role: "Bruiser",
    threat: "Major",
    description:
      "Serpentfolk were once humans but have been mutated into snake like humanoids by worshipping a vile snake god. Zealous followers of their evil deity, serpentfolk expand their ranks by spreading the faith while secretly undermining civilizations to prepare for serpentfolk to once rule the lands. Serpentfolk abominations are large snake like monsters that are the elite warriors of the serpentfolks.",
    tactics: (
      <span>
        Serpentfolk abominations prefer to fight near heroes to use poison
        scimitar and constrict, and use{" "}
        <Link className="internal-link" to="/combat-abilities#taunt">
          taunt
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Serpentfolk Abomination"
        hp="24"
        evn="12"
        mgt="11"
        res="10"
        pb="2"
        type="Large Monstrosity"
        tier="1"
        threat="Major"
        role="Bruiser"
        vision="night"
        resistances="toxic"
        basicMelee="4 physical"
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
            name: "Poison Scimitar",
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
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },

          {
            // basic: true,
            name: "Constrict",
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
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>{" "}
                (overcome ends) and the serpentfolk abomination can only have
                one creature seized in this way at a time
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Wererat",
    tier: "1",
    type: "Monstrosity",
    role: "Skirmisher",
    threat: "Standard",
    description:
      "Quick, shape-shifting predator cursed by the moon, wererats bite their foes with cunning fury and unnatural resilience.",
    tactics: (
      <span>
        Wererats use shapechange if they aren't already in rat form, then rush
        the heroes to use cursed bite and{" "}
        <Link className="internal-link" to="/combat-abilities#move">
          move
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Wererat"
        hp="10"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Small or Medium Monstrosity"
        tier="1"
        vision="night"
        threat="Standard"
        role="Skirmisher"
        basicMelee="4 physical"
        basicRanged="3 physical (3 zones)"
        actions={[
          {
            // basic: true,
            name: "Cursed Bite (Rat Form Only)",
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
            success:
              "Target becomes cursed with lycanthropy (safe rest ends). If the target is reduced to 0 hit points while cursed with lycanthropy, they must make an overcome roll. On a failure, they transform into a wererat under the GM's control and heal equal to their shaken value. On a success, they become immune to the curse until after a safe rest.",
          },
        ]}
        maneuvers={[
          {
            // basic: true,
            name: "Shapechange",
            keywords: "magical, shapeshift",
            effect:
              "Wererat transforms into a humanoid rat form, or they return to their true humanoid form.",
          },
        ]}
      />
    ),
  },
  {
    name: "Werewolf",
    tier: "1",
    type: "Monstrosity",
    role: "Bruiser",
    threat: "Major",
    description:
      "Savage, shape-shifting predator cursed by the moon, werewolves tear through foes with primal fury and unnatural resilience.",
    tactics: (
      <span>
        Werewolves use shapechange if they aren't already in wolf form, then
        rush the heroes to use cursed bite and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Werewolf"
        hp="24"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Small or Medium Monstrosity"
        tier="1"
        threat="Major"
        role="Bruiser"
        vision="night"
        basicMelee="4 physical"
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
          {
            name: "Pack Tactics",
            description:
              "The werewolf gains +1 fortune on attack rolls against creatures engaged to an ally",
          },
        ]}
        actions={[
          {
            // basic: true,
            name: "Cursed Bite (Wolf Form Only)",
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
            success:
              "Target becomes cursed with lycanthropy (safe rest ends). If the target is reduced to 0 hit points while cursed with lycanthropy, they must make an overcome roll. On a failure, they transform into a werewolf under the GM's control and heal equal to their shaken value. On a success, they become immune to the curse until after a safe rest.",
          },
        ]}
        maneuvers={[
          {
            // basic: true,
            name: "Shapechange",
            keywords: "magical, shapeshift",
            effect:
              "Werewolf transforms into a large humanoid wolf form, or they return to their true humanoid form.",
          },
        ]}
      />
    ),
  },
  {
    name: "Alpha Werewolf",
    tier: "1",
    type: "Monstrosity",
    role: "Bruiser",
    threat: "Boss",
    description:
      "Savage, shape-shifting predator cursed by the moon, werewolves tear through foes with primal fury and unnatural resilience. The alpha werewolf is the fierce leader of a pack of werewolves, and is the most powerful of them all.",
    tactics: (
      <span>
        The alpha werewolf uses shapechange if not already in wolf form, then
        rushes the heroes to use cursed bite and{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as their maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Alpha Werewolf"
        hp="72"
        evn="12"
        mgt="15"
        res="10"
        pb="2"
        type="Small or Medium Monstrosity"
        tier="1"
        threat="Boss"
        role="Bruiser"
        vision="night"
        basicMelee="6 physical"
        basicRanged="4 physical (3 zones)"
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
          {
            name: "Blood Sense",
            description:
              "The alpha werewolf gains +1 fortune on attack rolls against shaken creatures",
          },
        ]}
        actions={[
          {
            // basic: true,
            name: "Cursed Bite (Wolf Form Only)",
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
            success:
              "Target becomes cursed with lycanthropy (safe rest ends). If the target is reduced to 0 hit points while cursed with lycanthropy, they must make an overcome roll. On a failure, they transform into a werewolf under the GM's control and heal equal to their shaken value. On a success, they become immune to the curse until after a safe rest.",
          },
        ]}
        maneuvers={[
          {
            // basic: true,
            name: "Shapechange",
            keywords: "magical, shapeshift",
            effect:
              "Alpha werewolf transforms into a large humanoid wolf form, or they return to their true humanoid form.",
          },
        ]}
        bossActions={[
          {
            name: "Primal Roar",
            round: "1",
            keywords: "range",
            target: <span>1d4+1 enemies</span>,
            defense: "Spirit",
            critical: (
              <span>
                Same as a success, and the target must spend a maneuver on their
                next turn to{" "}
                <Link className="internal-link" to="/combat-abilities#move">
                  move
                </Link>{" "}
                away from the alpha werewolf
              </span>
            ),
            success: (
              <span>
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (overcome ends)
              </span>
            ),
            partial: "hindered (next turn ends)",
          },
          {
            name: "Summon the Pack",
            round: "3",
            effect:
              "4 lesser werewolves (see below statblock) appear within 2 zones of the alpha werewolf",
          },
          {
            name: "Savage Rage",
            round: "5",
            duration: "Scene ends",
            effect:
              "The alpha werewolf gains +1 fortune to all attack rolls and ends any negative effects on itself",
          },
        ]}
      />
    ),
    secondaryMonster: (
      <Monster
        name="Lesser Werewolf"
        hp="2"
        evn="12"
        mgt="17"
        res="10"
        pb="2"
        type="Medium Monstrosity"
        tier="1"
        threat="Minion"
        role=""
        vision="night"
        basicMelee="1 physical"
      />
    ),
  },
  {
    name: "Cave Worm",
    tier: "2",
    type: "Monstrosity",
    role: "Bruiser",
    threat: "Boss",
    description:
      "Cave worms are colossal worms that burrow through the earth, leaving behind massive tracts of tunnels. Most travelers rarely see cave worms but the tremors from their incoming arrival is a fear many share.",
    tactics: (
      <span>
        Cave worms prefer to fight close enough to heroes to use bite and each
        turn use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Cave Worm"
        hp="180"
        evn="14"
        mgt="17"
        res="12"
        pb="4"
        type="Colossal Monstrosity"
        tier="2"
        threat="Boss"
        role="Bruiser"
        vision="night"
        speeds="burrow 1"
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
          {
            name: "Inexorable Movement",
            description: (
              <span>
                The cave worm ignores movement penalties from difficult zones.
              </span>
            ),
          },
          {
            name: "Shifting Ground",
            description: (
              <span>
                The cave worm's colossal movements make the ground shake as it
                burrows. The cave worm's zone is a difficult zone for huge or
                smaller creatures.
              </span>
            ),
          },
        ]}
        basicMelee="12 physical"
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
            damage: "12 physical damage",
            success: (
              <span>
                If Huge or smaller, the target gets swallowed by the cave worm.
                While swallowed, the target is{" "}
                <Link className="internal-link" to="/rules/combat#stealth">
                  blinded
                </Link>
                ,{" "}
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>
                , and takes 4{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                toxic damage. If a swallowed creature deals 8 or more damage to
                the cave worm on a single turn, the cave worm throws up that
                creature. All swallowed creatures are freed when the cave worm
                is reduced to 0 hit points.
              </span>
            ),
          },
          {
            // basic: false,
            name: "Regurgitate",
            keywords: "range, weapon",
            target: <span>1 creature within 3 zones</span>,
            defense: "Guard",
            damage: "8 physical damage",
            effect:
              "The cave worm spits out a creature or rock from its stomach. If it spits out a creature, that creature is no longer swallowed and takes crash damage.",
          },
        ]}
        bossActions={[
          {
            name: "Burrow Charge",
            target: "All creatures in 1 zone",
            keywords: "range",
            round: "1",
            defense: "Guard",
            damage: "10 physical",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>
              </span>
            ),
            effect: (
              <span>
                The cave worm burrows underground and pops up in the targeted
                zone.
              </span>
            ),
          },
          {
            name: "Thrash",
            round: "3",
            target: "Each other creature within 1 zone of the worm",
            keywords: "range",
            defense: "Guard",
            damage: "10 physical",
          },
          {
            name: "Tail Tremors",
            round: "5",
            duration: "Scene ends",
            keywords: "range",
            target: "All other creatures within 1 zone of the cave worm",
            defense: "Guard",
            critical: "Same as success, and 6 physical damage",
            success: "prone",
            effect: "Targeted zones become difficult zones",
          },
        ]}
      />
    ),
  },
  {
    name: "Sphinx",
    tier: "2",
    type: "Monstrosity",
    role: "Disabler",
    threat: "Boss",
    description:
      "Sphinxes are majestic and magical creatures that look like a large lion with the head of a human. Sphinxes collect knowledge and have an innate understanding of prophecy and time. They are usually willing to help respectable mortals, but sphinxes are quick to anger.",
    tactics: (
      <span>
        Sphinxes prefer to fight close enough to heroes to use distortion claw
        and each turn use{" "}
        <Link className="internal-link" to="/combat-abilities#hinder">
          hinder
        </Link>{" "}
        or infinite knowledge as a maneuver.
      </span>
    ),
    statBlock: (
      <Monster
        name="Sphinx"
        hp="156"
        evn="13"
        mgt="15"
        res="13"
        pb="4"
        type="Large Monstrosity"
        tier="2"
        threat="Boss"
        role="Disabler"
        vision="night"
        speeds="fly 1"
        basicMelee="10 physical"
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
          {
            name: "Oracle's Curse",
            description: (
              <span>
                Enemies within the sphinx's zone take{" "}
                <Modifier type="mf" count="1" /> to all rolls.
              </span>
            ),
          },
        ]}
        actions={[
          {
            // basic: false,
            name: "Distortion Claw",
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
            damage: "10 physical damage",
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
            name: "Unravel Magic",
            keywords: "magical, range",
            target: <span>1 magical effect within 1 zone</span>,
            effect:
              "If the magical effect's tier (spell tier if the effect originates from a spell) is 2 or less, the targeted effect ends. Otherwise, the sphinx makes an attack roll against the Spirit of the creature that created the effect (or a TN of 10 + double the effect’s tier if there is no such creature). On a success or higher, the targeted effect ends.",
          },
        ]}
        maneuvers={[
          {
            name: "Infinite Knowledge",
            effect: (
              <span>
                The sphinx can use{" "}
                <Link className="internal-link" to="/combat-abilities#study">
                  study
                </Link>{" "}
                on all enemies
              </span>
            ),
          },
        ]}
        bossActions={[
          {
            name: "Time Dilation",
            target: "All creatures in 1 zone",
            keywords: "magical, range",
            round: "1",
            defense: "Spirit",
            damage: "10 arcane",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (overcome ends)
              </span>
            ),
          },
          {
            name: "Greater Curse",
            round: "3",
            keywords: "magical",
            effect:
              "The sphinx's oracle's curse penalty increases to +2 misfortunes, and it affects all enemies within 1 zone of the sphinx",
          },
          {
            name: "Desperate Foresight",
            round: "5",
            duration: "Scene ends",
            effect:
              "When the sphinx makes a roll, it can roll again and take the higher result.",
          },
        ]}
      />
    ),
  },
  {
    name: "Storm Eagle",
    tier: "2",
    type: "Monstrosity",
    role: "Artillery",
    threat: "Major",
    description:
      "Storm Eagles are huge blue feathered eagles that command the weather around them. They call lightning down upon their prey to fry it before swooping down to claim their prize.",
    tactics: (
      <span>
        Storm Eagles prefer to fight afar from heroes to use{" "}
        <Link className="internal-link" to="/combat-abilities#aim">
          aim
        </Link>{" "}
        then either call lightning or cyclone.
      </span>
    ),
    statBlock: (
      <Monster
        name="Storm Eagle"
        hp="44"
        evn="14"
        mgt="15"
        res="12"
        pb="4"
        type="Huge Monstrosity"
        tier="2"
        threat="Major"
        role="Artillery"
        resistances="lightning"
        speeds="fly 1"
        basicMelee="6 physical"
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
            name: "Storm Aura",
            description: (
              <span>
                The storm eagle's zone is a{" "}
                <Link className="internal-link" to="/rules/combat#zone-types">
                  dangerous zone
                </Link>{" "}
                (2 lightning damage) for enemies.
              </span>
            ),
          },
        ]}
        actions={[
          {
            // basic: false,
            name: "Call Lightning",
            keywords: "magical, range",
            target: <span>1 creature within 3 zones</span>,
            defense: "Guard",
            damage: "6 lightning damage",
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
            name: "Cyclone",
            keywords: "magical, range, recharge",
            target: <span>1 zone within 2 zones</span>,
            duration: "Scene ends",
            effect: (
              <span>
                Targeted zone becomes a{" "}
                <Link className="internal-link" to="/rules/combat#zone-types">
                  difficult zone and dangerous zone
                </Link>{" "}
                (2 physical damage). As a maneuver, the storm eagle can make one
                attack roll against the Guard of a creature within 1 zone of one
                of its active cyclones, dealing 3 lightning damage.
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Kraken",
    tier: "3",
    type: "Monstrosity",
    role: "Disabler",
    threat: "Boss",
    description:
      "Krakens are mysterious and enormous squid-like leviathans that are incredibly intelligent and cruel. Legends say the krakens were the first creations of the gods, and once the gods created other mortals, krakens developed an ages-old grudge against other creatures. Krakens dwell deep within the ocean while plotting sinister plans that take centuries to unfold.",
    tactics: (
      <span>
        Krakens prefer to fight close enough to heroes to use tentacle or bite
        if they have a seized target, and will use constrict if they have anyone
        seized.
      </span>
    ),
    statBlock: (
      <Monster
        name="Kraken"
        hp="288"
        evn="15"
        mgt="17"
        res="15"
        pb="6"
        type="Colossal Monstrosity"
        tier="3"
        threat="Boss"
        role="Disabler"
        vision="night"
        speeds="land 0, swim 2"
        resistances="cold, psychic, toxic"
        basicMelee="15 physical"
        basicRanged="12 toxic (3 zones)"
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
          {
            name: "Aquatic",
            description: "The kraken can breathe underwater",
          },
          {
            name: "Turbulent Waters",
            description: (
              <span>
                All zones within 1 zone of the kraken are{" "}
                <Link className="internal-link" to="/rules/combat#zone-types">
                  difficult zones
                </Link>{" "}
                except to the kraken.
              </span>
            ),
          },
        ]}
        actions={[
          {
            // basic: true,
            name: "Tentacle",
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
            damage: "15 physical damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>{" "}
                (overcome ends)
              </span>
            ),
          },
          {
            // basic: false,
            name: "Bite",
            keywords: "melee, weapon",
            target: <span>1 creature seized by the kraken's tentacles</span>,
            defense: "Guard",
            damage: "15 physical damage",
            success: (
              <span>
                If Huge or smaller, the target gets swallowed by the kraken.
                While swallowed, the target is{" "}
                <Link className="internal-link" to="/rules/combat#stealth">
                  blinded
                </Link>
                ,{" "}
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>
                , and takes 6{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                toxic damage. If a swallowed creature deals 12 or more damage to
                the kraken on a single turn, the kraken throws up that creature.
                All swallowed creatures are freed when the kraken is reduced to
                0 hit points.
              </span>
            ),
          },
        ]}
        maneuvers={[
          {
            name: "Constrict",
            target: "All creatures seized by the kraken’s tentacles",
            damage: "6 physical damage",
            effect:
              "If the target is holding their breath, then they lose 1d4 rounds of air",
          },
        ]}
        bossActions={[
          {
            name: "Lightning Storm",
            target: "All creatures in 1 zone",
            keywords: "magical, range",
            round: "1",
            defense: "Guard",
            damage: "15 lightning",
            effect: (
              <span>
                Targeted zone becomes a{" "}
                <Link className="internal-link" to="/rules/combat#zone-types">
                  dangerous zone
                </Link>{" "}
                (6 lightning damage) for the scene
              </span>
            ),
          },
          {
            name: "Ink Cloud",
            round: "3",
            keywords: "magical, range",
            duration: "Scene ends",
            target: "All zones within 1 zone of the kraken",
            effect: (
              <span>
                Targeted zones become filled with black ink, making creatures
                other than the kraken within them{" "}
                <Link className="internal-link" to="/rules/combat#stealth">
                  obscured
                </Link>{" "}
                and the zones also become{" "}
                <Link className="internal-link" to="/rules/combat#zone-types">
                  dangerous zone
                </Link>{" "}
                (6 toxic damage) for creatures other than the kraken. When a
                creature takes this damage, the kraken makes an attack roll
                against that creature's Guard, and the creature is{" "}
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (next turn ends) on a success or higher.
              </span>
            ),
          },
          {
            name: "Psychic Scream",
            round: "5",
            keywords: "magical, range",
            target: "All enemies",
            defense: "Spirit",
            damage: "15 psychic damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (overcome ends)
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Terror That Walks",
    tier: "3",
    type: "Monstrosity",
    role: "Bruiser",
    threat: "Boss",
    description:
      "The Terror That Walks is a colossal kaiju-like reptile that hibernates for centuries before eventually awakening to cause massive destruction that can level entire kingdoms and then once satiated, retreats back into the ocean. The origins and motivations of the giant monstrosity are unknown as none except the world's mightiest heroes can get close enough to the beast and live.",
    tactics: (
      <span>
        The Terror That Walks prefers to fight close enough to heroes to use
        bite and uses beam of utter destruction against any clustered or ranged
        foes.
      </span>
    ),
    statBlock: (
      <Monster
        name="Terror That Walks"
        hp="324"
        evn="16"
        mgt="19"
        res="14"
        pb="6"
        type="Colossal Monstrosity"
        tier="3"
        threat="Boss"
        role="Bruiser"
        vision="night"
        speeds="land 2, swim 2"
        resistances="arcane, physical, toxic"
        basicMelee="18 physical"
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
          {
            name: "Aquatic",
            description: "The terror that walks can breathe underwater",
          },
          {
            name: "Regeneration",
            description: (
              <span>
                The terror that walks has <ToolTip preset="regen" /> 6.
              </span>
            ),
          },
        ]}
        actions={[
          {
            // basic: true,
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
            damage: "18 physical damage",
            success: (
              <span>
                If Huge or smaller, the target gets swallowed by the kaiju.
                While swallowed, the target is{" "}
                <Link className="internal-link" to="/rules/combat#stealth">
                  blinded
                </Link>
                ,{" "}
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>
                , and takes 6{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                toxic damage. If a swallowed creature deals 12 or more damage to
                the kaiju on a single turn, the kaiju throws up that creature.
                All swallowed creatures are freed when the kaiju is reduced to 0
                hit points.
              </span>
            ),
          },
          {
            // basic: true,
            name: "Beam of Utter Destruction",
            keywords: "magical, range, recharge",
            target: (
              <span>All creatures in 3 connected zones within 5 zones</span>
            ),
            defense: "Spirit",
            damage: "15 arcane damage",
            success: (
              <span>
                6{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                arcane damage
              </span>
            ),
          },
        ]}
        bossActions={[
          {
            name: "World Ending Roar",
            target: "All enemies",
            keywords: "range",
            round: "1",
            defense: "Spirit",
            critical: (
              <span>
                Same as a success, and the target becomes{" "}
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                while hindered
              </span>
            ),
            success: (
              <span>
                <Link className="internal-link" to="/conditions#hindered">
                  hindered
                </Link>{" "}
                (overcome ends)
              </span>
            ),
            partial: "hindered (next turn ends)",
          },
          {
            name: "Trample",
            round: "3",
            target:
              "All other creatures within 1 zone of the terror that walks",
            defense: "Guard",
            keywords: "range",
            damage: "15 physical",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>
              </span>
            ),
          },
          {
            name: "Destructive Blood",
            round: "5",
            duration: "Scene ends",
            effect: (
              <span>
                The terror that walks' blood begins emitting magical radiation.
                All zones within 1 zone of the terror that walks become{" "}
                <Link className="internal-link" to="/rules/combat#zone-types">
                  dangerous zone
                </Link>{" "}
                (6 arcane damage) for creatures other than the terror that
                walks. This aura moves with the terror that walks.
              </span>
            ),
            keywords: "aura, magical",
          },
        ]}
      />
    ),
  },
  {
    name: "Astral Worm",
    tier: "3",
    type: "Monstrosity",
    role: "Bruiser",
    threat: "Major",
    description:
      "Astral worms are giant flying worms that swim through the astral sea and feast upon unaware travellers to the strange place. Anyone swallowed by the giant worm is trapped inside its dimensional stomach. Those that have survived an astral worm attack speak of great treasures trapped within the astral worm's dimensional stomach.",
    tactics: (
      <span>
        Astral Worms prefer to fight near heroes using bite, thrash, or mental
        overload if available.
      </span>
    ),
    statBlock: (
      <Monster
        name="Astral Worm"
        hp="108"
        evn="16"
        mgt="19"
        res="14"
        pb="6"
        type="Colossal Monstrosity"
        tier="3"
        threat="Major"
        role="Bruiser"
        vision="night"
        resistances="arcane"
        basicMelee="12 physical"
        speeds="fly 1"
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
            name: "Antimagic Zone",
            description: (
              <span>
                When a creature within 1 zone of the astral worm uses a magical
                ability, they must succeed on an overcome roll or the ability
                has no effect.
              </span>
            ),
          },
        ]}
        actions={[
          {
            // basic: true,
            name: "Bite",
            keywords: "melee, weapon",
            target: <span>1 engaged creature</span>,
            defense: "Guard",
            damage: "12 physical damage",
            success: (
              <span>
                If Huge or smaller, the target is swallowed by the astral worm.
                While swallowed, the target is in a small dimensional realm with
                the other contents of the worm's stomach. A swallowed creature
                can spend an action to make a skill roll toward a d4 positive{" "}
                <Link
                  className="internal-link"
                  to="/rules/skills#progress-countdowns"
                >
                  countdown
                </Link>{" "}
                to break out. When the countdown is completed, that creature
                escapes into an unoccupied space in the astral worm's zone. All
                swallowed creatures are freed when the astral worm is reduced to
                0 hit points. These are the only ways to escape its dimensional
                stomach.
              </span>
            ),
          },
          {
            // basic: false,
            name: "Thrash",
            keywords: "melee, weapon",
            target: <span>1d4+1 engaged creatures</span>,
            defense: "Guard",
            damage: "9 physical damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>
              </span>
            ),
          },
          {
            // basic: false,
            name: "Mental Overload",
            keywords: "magical, range, recharge",
            target: <span>All enemies within 1 zone</span>,
            defense: "Spirit",
            damage: "9 psychic damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#dazed">
                  dazed
                </Link>{" "}
                (overcome ends)
              </span>
            ),
          },
        ]}
      />
    ),
  },
];

export default MonstrosityMonsters;

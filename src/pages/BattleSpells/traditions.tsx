import AbilityCard from "../../components/AbilityCard";
import { airSpells } from "../../content/spells/air";
import { arcaneSpells } from "../../content/spells/arcane";
import { deathSpells } from "../../content/spells/death";
import { earthSpells } from "../../content/spells/earth";
import { eldritchSpells } from "../../content/spells/eldritch";
import { enchantmentSpells } from "../../content/spells/enchantment";
import { fireSpells } from "../../content/spells/fire";
import { gravitySpells } from "../../content/spells/gravity";
import { holySpells } from "../../content/spells/holy";
import { iceSpells } from "../../content/spells/ice";
import { illusionSpells } from "../../content/spells/illusion";
import { lifeSpells } from "../../content/spells/life";
import { lightSpells } from "../../content/spells/light";
import { natureSpells } from "../../content/spells/nature";
import { protectionSpells } from "../../content/spells/protection";
import { shadowSpells } from "../../content/spells/shadow";
import { teleportationSpells } from "../../content/spells/teleportation";
import { timeSpells } from "../../content/spells/time";
import { toxicSpells } from "../../content/spells/toxic";
import { unholySpells } from "../../content/spells/unholy";
import { warSpells } from "../../content/spells/war";
import { waterSpells } from "../../content/spells/water";
import type { BattleSpell } from "../../content/spells/types";

function spellTiers(spells: readonly BattleSpell[]) {
  return Array.from(
    { length: Math.max(...spells.map((s) => s.tier)) + 1 },
    (_, tier) =>
      spells
        .filter((s) => s.tier === tier)
        .map((definition) => {
          const { name, actionType, anchor, card, supplement } = definition;
          const ability = <AbilityCard accordion {...card} />;
          return {
            definition,
            name,
            actType: actionType,
            anchor,
            spell: supplement ? (
              <div>
                {ability}
                {supplement}
              </div>
            ) : (
              ability
            ),
          };
        }),
  );
}

export const entries = [
  {
    id: "air",
    title: "Air Tradition",
    description: (
      <p>
        Practitioners of the air tradition channel the primordial magic of skies
        and storms.
      </p>
    ),
    tiers: spellTiers(airSpells),
  },
  {
    id: "arcane",
    title: "Arcane Tradition",
    description: (
      <p>
        Students of the arcane tradition manipulate the raw essence of magic,
        sometimes with unpredictable results.
      </p>
    ),
    tiers: spellTiers(arcaneSpells),
  },
  {
    id: "death",
    title: "Death Tradition",
    description: (
      <p>
        Those that study the death tradition are reviled as fearsome
        necromancers.
      </p>
    ),
    tiers: spellTiers(deathSpells),
  },
  {
    id: "earth",
    title: "Earth Tradition",
    description: (
      <p>The earth tradition channels the power of the ground and mountains.</p>
    ),
    tiers: spellTiers(earthSpells),
  },
  {
    id: "eldritch",
    title: "Eldritch Tradition",
    description: (
      <p>
        The eldritch tradition focuses on otherworldly psychic magic that can
        induce madness in others.
      </p>
    ),
    tiers: spellTiers(eldritchSpells),
  },
  {
    id: "enchantment",
    title: "Enchantment Tradition",
    description: (
      <p>
        The enchantment tradition is subtle magic that manipulates others’
        emotions or mind.
      </p>
    ),
    tiers: spellTiers(enchantmentSpells),
  },
  {
    id: "fire",
    title: "Fire Tradition",
    description: (
      <p>
        Of the elemental traditions, fire is considered the most destructive and
        dangerous.
      </p>
    ),
    tiers: spellTiers(fireSpells),
  },
  {
    id: "gravity",
    title: "Gravity Tradition",
    description: (
      <p>
        The gravity tradition calls upon the esoteric magic of gravity to crush
        foes.
      </p>
    ),
    tiers: spellTiers(gravitySpells),
  },
  {
    id: "holy",
    title: "Holy Tradition",
    description: (
      <p>
        Acolytes of the holy tradition channel the raw power of heavens and
        their servitors.
      </p>
    ),
    tiers: spellTiers(holySpells),
  },
  {
    id: "ice",
    title: "Ice Tradition",
    description: (
      <p>
        Practitioners of the ice tradition freeze their foes and make the
        environment hazardous.
      </p>
    ),
    tiers: spellTiers(iceSpells),
  },
  {
    id: "illusion",
    title: "Illusion Tradition",
    description: (
      <p>
        The illusion tradition is cunning magic that uses deceitful illusions to
        trick others.
      </p>
    ),
    tiers: spellTiers(illusionSpells),
  },
  {
    id: "life",
    title: "Life Tradition",
    description: (
      <p>
        Those that specialize in the life tradition restore wounds and keep
        others alive.
      </p>
    ),
    tiers: spellTiers(lifeSpells),
  },
  {
    id: "light",
    title: "Light Tradition",
    description: (
      <p>The light tradition channels the power of stars and sun.</p>
    ),
    tiers: spellTiers(lightSpells),
  },
  {
    id: "nature",
    title: "Nature Tradition",
    description: (
      <p>
        Practitioners of the nature tradition learn to manipulate the earth and
        animals around them.
      </p>
    ),
    tiers: spellTiers(natureSpells),
  },
  {
    id: "protection",
    title: "Protection Tradition",
    description: (
      <p>
        The protection tradition focuses on magic to shield yourself and others
        from harm.
      </p>
    ),
    tiers: spellTiers(protectionSpells),
  },
  {
    id: "shadow",
    title: "Shadow Tradition",
    description: (
      <p>
        The shadow tradition channels life draining darkness that lives within
        the shadow realm.
      </p>
    ),
    tiers: spellTiers(shadowSpells),
  },
  {
    id: "teleportation",
    title: "Teleportation Tradition",
    description: (
      <p>Students of the teleportation tradition prefer to travel in style.</p>
    ),
    tiers: spellTiers(teleportationSpells),
  },
  {
    id: "time",
    title: "Time Tradition",
    description: (
      <p>
        The time tradition taps into the esoteric and dangerous magic of
        chronomancy.
      </p>
    ),
    tiers: spellTiers(timeSpells),
  },
  {
    id: "toxic",
    title: "Toxic Tradition",
    description: (
      <p>
        The toxic tradition manipulates the dangerous power of poison and acid.
      </p>
    ),
    tiers: spellTiers(toxicSpells),
  },
  {
    id: "unholy",
    title: "Unholy Tradition",
    description: (
      <p>
        The unholy tradition calls upon the dark powers of the lower realms.
      </p>
    ),
    tiers: spellTiers(unholySpells),
  },
  {
    id: "war",
    title: "War Tradition",
    description: (
      <p>
        Developed as a way for magic to be utilized in battle, the war tradition
        is well practiced by mages that wield weapons.
      </p>
    ),
    tiers: spellTiers(warSpells),
  },
  {
    id: "water",
    title: "Water Tradition",
    description: (
      <p>The water tradition channels the power of the rivers and oceans.</p>
    ),
    tiers: spellTiers(waterSpells),
  },
];

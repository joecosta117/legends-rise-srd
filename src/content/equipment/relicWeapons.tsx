import { Link } from "react-router-dom";
import type { Relic } from "./types";
const energyWeaponEffect = (
  <>
    <p>
      Each energy weapon is attuned to a damage type upon creation. All damage
      dealt by this weapon is the attuned damage type, and it deals additional
      damage equal to your tier. On a critically successful{" "}
      <Link className="internal-link" to="/combat-abilities#strike">
        strike
      </Link>
      , the target takes 1{" "}
      <Link className="internal-link" to="/rules/combat#ongoing-damage">
        ongoing
      </Link>{" "}
      damage per your tier of the attuned damage type.
    </p>
  </>
);
export const relicWeapons = [
  {
    id: "item.relicweapons.bane-weapon",
    name: "Bane Weapon",
    tier: 1,
    description: (
      <p className="item__description">
        <i>
          This magical weapon possesses a magical rune attuned against a
          specific type of creature.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          Each bane weapon is enchanted against a creature type from aberration,
          angel, beast, construct, dragon, elemental, faerie, fiend, giant,
          monstrosity, ooze, plant, or undead. This weapon deals additional
          damage equal to your tier against the item’s chosen creature type.
        </p>
      </>
    ),
  },
  {
    id: "item.relicweapons.energy-weapon",
    name: "Energy Weapon",
    benefit: { damageType: "attuned" },
    tier: 1,
    description: (
      <p className="item__description">
        <i>This weapon has been enchanted with destructive energy.</i>
      </p>
    ),
    body: (
      <>
        <p>
          Each energy weapon is attuned to a damage type upon creation. All
          damage dealt by this weapon is the attuned damage type. On a
          critically successful{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>
          , the target takes 1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          damage per your tier of the attuned damage type.
        </p>
      </>
    ),
  },
  {
    id: "item.relicweapons.keen-weapon",
    name: "Keen Weapon",
    benefit: { criticalPerTier: 3 },
    tier: 1,
    description: (
      <p className="item__description">
        <i>This weapon is crafted with a magically sharp edge.</i>
      </p>
    ),
    body: (
      <>
        <p>
          The extra damage on a critically successful{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          with this weapon increases to triple your tier.
        </p>
      </>
    ),
  },
  {
    id: "item.relicweapons.returning-weapon",
    name: "Returning Weapon",
    tier: 1,
    description: (
      <p className="item__description">
        <i>This weapon returns to your hand after being thrown.</i>
      </p>
    ),
    body: (
      <>
        <p>
          If the weapon is a thrown ranged weapon, then it returns to your hand
          after being thrown. If the weapon isn’t a thrown ranged weapon, then
          it can be used as a thrown ranged weapon. It deals a thrown ranged
          weapon’s damage when thrown and then returns back to your hand.
        </p>
      </>
    ),
  },
  {
    id: "item.relicweapons.terror-weapon",
    name: "Terror Weapon",
    tier: 1,
    description: (
      <p className="item__description">
        <i>This weapon strikes magical fear in the minds of your foes.</i>
      </p>
    ),
    body: (
      <>
        <p>
          On a successful{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          using this weapon, the target becomes{" "}
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (next turn ends).
        </p>
      </>
    ),
  },
  {
    id: "item.relicweapons.transforming-weapon",
    name: "Transforming Weapon",
    tier: 1,
    description: (
      <p className="item__description">
        <i>This weapon can transform into another weapon.</i>
      </p>
    ),
    body: (
      <>
        <p>
          As a free action, you can transform this weapon into another weapon
          group, weapon type, or both.
        </p>
      </>
    ),
  },
  {
    id: "item.relicweapons.vampiric-weapon",
    name: "Vampiric Weapon",
    benefit: { damageType: "necrotic" },
    tier: 1,
    description: (
      <p className="item__description">
        <i>
          This weapon oozes necrotic magic that drains the life of your foes.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          This weapon deals necrotic damage instead of the weapon's normal
          damage type. On a critically successful{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          using this weapon, you gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          equal to your proficiency bonus (scene ends).
        </p>
      </>
    ),
  },
  {
    id: "item.relicweapons.wounding-weapon",
    name: "Wounding Weapon",
    tier: 1,
    description: (
      <p className="item__description">
        <i>
          This weapon is crafted with a jagged edge or other vicious design.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          On a successful{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          using this weapon, the target takes 1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          physical damage per your tier.
        </p>
      </>
    ),
  },
  {
    id: "item.relicweapons.greater-energy-weapon",
    name: "Greater Energy Weapon",
    benefit: { damageType: "attuned", damagePerTier: 1 },
    tier: 2,
    description: (
      <p className="item__description">
        <i>This weapon has been enchanted with destructive energy.</i>
      </p>
    ),
    body: energyWeaponEffect,
  },
  {
    id: "item.relicweapons.greater-vampiric-weapon",
    name: "Greater Vampiric Weapon",
    benefit: { damageType: "necrotic", damagePerTier: 1 },
    tier: 2,
    description: (
      <p className="item__description">
        <i>
          This weapon oozes necrotic magic that drains the life of your foes.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          This weapon deals necrotic damage instead of the weapon's normal
          damage type, and deals additional damage equal to your tier. On a
          critically successful{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          using this weapon, you gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          equal to your proficiency bonus (scene ends).
        </p>
      </>
    ),
  },
  {
    id: "item.relicweapons.greater-wounding-weapon",
    name: "Greater Wounding Weapon",
    tier: 2,
    description: (
      <p className="item__description">
        <i>
          This weapon is crafted with a jagged edge or other vicious design.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          On a successful{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          using this weapon, the target takes 2{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          physical damage per your tier.
        </p>
      </>
    ),
  },
  {
    id: "item.relicweapons.phasing-weapon",
    name: "Phasing Weapon",
    requires: "ranged",
    tier: 2,
    description: (
      <p className="item__description">
        <i>
          This magical weapon possesses a rune that lets its ammunitation pass
          through objects.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          This relic can only be a ranged weapon. When you{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          using this weapon, ignore any penalty from{" "}
          <Link className="internal-link" to="/rules/combat#stealth">
            cover
          </Link>{" "}
          and you can attack creatures through physical obstacles, provided you
          know their location.
        </p>
      </>
    ),
  },
  {
    id: "item.relicweapons.animated-weapon",
    name: "Animated Weapon",
    tier: 3,
    description: (
      <p className="item__description">
        <i>This weapon can be animated to fight for you.</i>
      </p>
    ),
    ability: {
      id: "item.relicweapons.animated-weapon.animate-weapon",
      attackRoll: true,
      card: {
        name: "Animate Weapon",
        actType: "Maneuver",
        descriptor:
          "You set free your weapon from your hand to attack your foes.",
        keywords: "Magical",
        duration: "Focus until scene ends",
        frequency: "Encounter",
        effect: (
          <span>
            The weapon animates and can move up to 1 zone before making a{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            using your proficiency bonus. Each time you focus on this ability,
            the weapon can move up to 1 zone and strikes again. While animated,
            you aren't wielding the weapon. When this ability ends, the weapon
            returns to your hand.
          </span>
        ),
      },
    },
  },
  {
    id: "item.relicweapons.luck-weapon",
    name: "Luck Weapon",
    tier: 3,
    description: (
      <p className="item__description">
        <i>This weapon is imbued with good fortune.</i>
      </p>
    ),
    body: (
      <>
        <p>
          Whenever you get a failure on a{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          with this weapon, you can reroll the{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          and take the higher result.
        </p>
      </>
    ),
  },
  {
    id: "item.relicweapons.superior-energy-weapon",
    name: "Superior Energy Weapon",
    benefit: { damageType: "attuned", damagePerTier: 1 },
    tier: 3,
    description: (
      <p className="item__description">
        <i>This weapon has been enchanted with destructive energy.</i>
      </p>
    ),
    ability: {
      id: "item.relicweapons.superior-energy-weapon.energy-burst",
      card: {
        name: "Energy Burst",
        actType: "Action",
        descriptor:
          "You unleash an explosion of elemental power from your weapon.",
        keywords: "Escalation, Magical",
        target: "1d4+1 enemies within your zone",
        defense: "Special",
        damage:
          "3 damage per your tier. The damage type matches the weapon’s chosen damage type. The targeted defense is Guard (natural damage types) or Spirit (mystical damage types).",
        frequency: "Encounter",
      },
    },
    body: energyWeaponEffect,
  },
  {
    id: "item.relicweapons.vorpal-sword",
    name: "Vorpal Sword",
    requires: "blades",
    tier: 3,
    description: (
      <p className="item__description">
        <i>This blade has a supernaturally sharp edge</i>
      </p>
    ),
    ability: {
      id: "item.relicweapons.vorpal-sword.decapitate",
      card: {
        name: "Decapitate",
        actType: "Reaction",
        frequency: "At-will",
        descriptor:
          "As you land a sure strike, your magically sharp blade slices off your foe’s head.",
        keywords: "Magical",
        trigger: (
          <span>
            You critically succeed on a{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            with this weapon against a creature with a head
          </span>
        ),
        effect: (
          <span>
            Target must succeed on an{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome roll
            </Link>{" "}
            or die. Major and boss enemies make this roll twice, and take the
            highest result.
          </span>
        ),
      },
    },
    body: (
      <>
        <p>
          This magic item can only be a blade weapon. You gain the following
          ability:
        </p>
      </>
    ),
  },
] as const satisfies readonly Relic[];

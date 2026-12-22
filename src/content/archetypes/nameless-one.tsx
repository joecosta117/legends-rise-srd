import { AttackText } from "../../components/AbilityCard/AttackText";
import type { LegendaryArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { hp12 } from "./shared";

export const namelessOne = {
  id: "archetype.nameless-one",
  title: "Nameless One",
  classification: "Legendary",
  level: 8,
  hitPoints: 12,
  description: (
    <p>
      You have delved too deeply into the magic of the void realm, the strange
      space beyond mortal comprehension. After so much void corruption, you have
      begun to evolve into something unfathomable, an entity that will one day
      rule the void.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.nameless-one.void-body",
      benefit: { creatureType: "Aberration", resistances: ["Psychic"] },
      level: 8,
      name: "Void Body",
      body: (
        <>
          <p>
            Your mortal body begins its aberrant transformation and you gain the
            following benefits:
          </p>
          <ul>
            <li>
              <span>Your creature type becomes aberration.</span>
            </li>
            <li>
              <span>
                You don’t need to eat, drink, or breathe. You are unaffected by
                diseases and can’t die of old age.
              </span>
            </li>
            <li>
              <span>
                You can telepathically communicate with any creature within
                sight, or familiar creatures within your realm
              </span>
            </li>
            <li>
              <span>
                You gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#resistances-and-weaknesses"
                >
                  resistance
                </Link>{" "}
                to psychic damage.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.nameless-one.strange-mutation",
      level: 8,
      mutations: ["All Seeing", "Shared Anguish", "Tentacles"],
      name: "Strange Mutation",
      body: (
        <>
          <p>Choose one of the following mutations:</p>
          <ul>
            <li>
              <span>
                <i>All Seeing:</i> You have <ToolTip preset="blind" /> and can
                see anything{" "}
                <Link className="internal-link" to="/rules/combat#stealth">
                  invisible
                </Link>
                .
              </span>
            </li>
            <li>
              <span>
                <i>Shared Anguish:</i> When you take damage, all enemies within
                your zone take psychic damage equal to your tier.
              </span>
            </li>
            <li>
              <span>
                <i>Tentacles:</i> When you use a melee ability with a target,
                you can target anything within 1 zone.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.nameless-one.distort-reality",
      level: 10,
      spellGrants: [{ contentId: "spell.eldritch.twist-reality" }],
      name: "Distort Reality",
      body: (
        <p>
          You learn the{" "}
          <Link
            className="internal-link"
            to="/battle-spells#eldritch-twist-reality"
          >
            twist reality
          </Link>{" "}
          battle spell, even if you don’t know the eldritch magic tradition. You
          can cast the spell without spending mana.
        </p>
      ),
    },
    {
      id: "archetype.nameless-one.eldritch-ascendancy",
      level: 10,
      name: "Eldritch Ascendancy",
      attackRoll: true,
      body: (
        <>
          <p>
            Your soul and body transform into a terribly unknown aberration.
            Once per{" "}
            <Link className="internal-link" to="/rules/adventuring#resting">
              safe rest
            </Link>
            , when you die, your body disappears into a psychic explosion.{" "}
            <AttackText>
              Make an{" "}
              <Link className="internal-link" to="/rules/combat#attack-roll">
                attack roll
              </Link>{" "}
              against each foe’s Spirit within 1 zone, dealing psychic damage
              equal to your proficiency bonus. On a success, a target is also
              <Link className="internal-link" to="/conditions#dazed">
                dazed
              </Link>{" "}
              (scene ends).
            </AttackText>{" "}
            At the end of the scene, reality ripples and shakes as a slightly
            distorted version of yourself appears from nothing with hit points
            equal to your <ToolTip preset="shakenVal" />.
          </p>
          <p>
            At the end of your adventures, you disappear to venture deep within
            the void realm to become a nameless horror.
          </p>
        </>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;

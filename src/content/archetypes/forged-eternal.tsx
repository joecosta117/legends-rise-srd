import type { LegendaryArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { hp10, legendaryMagic, legendaryMana } from "./shared";

export const forgedEternal = {
  id: "archetype.forged-eternal",
  title: "Forged Eternal",
  classification: "Legendary",
  level: 8,
  hitPoints: 10,
  description: (
    <p>
      Your mortal shell was only the beginning. Through arcane craft, divine
      decree, or some unknowable convergence of will and invention, you have
      cast aside flesh and become something more: enduring, tireless, and
      unbound by time. Whether a gleaming war machine, a soul-forged sentinel,
      or a mind encoded into an eternal frame, you are living proof that legends
      can be built to last forever.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.forged-eternal.machine-knowledge",
      level: 8,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "arcane",
        withoutMana: legendaryMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Machine Knowledge",
      body: (
        <p>
          You delve into the magic of the arcane. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#arcane">
            arcane
          </Link>{" "}
          tradition {legendaryMagic}
        </p>
      ),
    },
    {
      id: "archetype.forged-eternal.forged-ascension",
      benefit: {
        creatureType: "Construct",
        defenses: ["Guard"],
        resistances: ["Arcane"],
      },
      level: 8,
      name: "Forged Ascension",
      body: (
        <>
          <p>
            You transfer your essence into a construct body and you gain the
            following benefits:
          </p>
          <ul>
            <li>
              <span>Your creature type becomes construct</span>
            </li>
            <li>
              <span>
                You don’t need to eat, drink, or breathe. You are unaffected by
                diseases and can’t die of old age.
              </span>
            </li>
            <li>
              <span>Your Guard increases by +1</span>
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
                to arcane damage.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.forged-eternal.augmented-modular-defense",
      level: 10,
      card: {
        name: "Augmented Modular Defense",
        actType: "Reaction",
        descriptor: "Your construct body adapts to protect you from harm.",
        frequency: "At-will",
        keywords: "Magical",
        trigger:
          "You make an overcome roll or an attack roll is made against you",
        effect: (
          <span>
            <span>Choose one of the following options:</span>
            <ul>
              <li>
                <span>After the roll is resolved, teleport up to 1 zone</span>
              </li>
              <li>
                <span>
                  Triggering attack roll takes <Modifier type="mf" count="1" />{" "}
                  only against you
                </span>
              </li>
              <li>
                <span>
                  Your overcome roll gains <Modifier type="f" count="1" />
                </span>
              </li>
            </ul>
          </span>
        ),
      },
    },
    {
      id: "archetype.forged-eternal.immortal-machine",
      level: 10,
      name: "Immortal Machine",
      body: (
        <p>
          If you are killed, your essence transfers to a backup construct body
          after 1d10 days. When your adventures end, it is not death that greets
          you, but silence. Your form enters a dormant state, buried beneath
          stone, sealed in a vault, or left standing vigil over a forgotten
          gate. Ages pass, empires crumble, but your legend does not fade.
          Someday, when the world needs your strength again, a spark will awaken
          you, and the forged eternal will rise once more.
        </p>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;

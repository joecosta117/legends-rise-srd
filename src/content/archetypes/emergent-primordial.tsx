import type { LegendaryArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { hp12 } from "./shared";

export const emergentPrimordial = {
  id: "archetype.emergent-primordial",
  title: "Emergent Primordial",
  classification: "Legendary",
  level: 8,
  hitPoints: 12,
  description: (
    <p>
      The dangerous elemental realms call to you as you seek to become a
      primordial, an elemental ruler of these realms.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.emergent-primordial.elemental-body",
      benefit: { creatureType: "Elemental" },
      level: 8,
      realms: [
        { id: "air", benefit: { resistances: ["Lightning"], fly: "land" } },
        { id: "earth", benefit: { resistances: ["Physical"] } },
        { id: "fire", benefit: { resistances: ["Fire"], nightVision: true } },
        { id: "ice", benefit: { resistances: ["Cold"] } },
        { id: "water", benefit: { resistances: ["Fire"], swim: "land" } },
      ],
      name: "Elemental Body",
      body: (
        <>
          <p>
            Your mortal body begins its transformation and you gain the
            following benefits:
          </p>
          <ul>
            <li>
              <span>Your creature type becomes elemental.</span>
            </li>
            <li>
              <span>
                You don’t need to eat, drink, or breathe. You are unaffected by
                diseases and can’t die of old age.
              </span>
            </li>
            <li>
              <span>
                Choose one of the elemental realms as your chosen realm: air,
                earth, fire, ice, or water:
              </span>
              <ul style={{ marginTop: "0", marginLeft: "10px" }}>
                <li>
                  <span>
                    <i>Air:</i> fly speed equal to your land speed, or increase
                    your current fly speed by +1, and{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#resistances-and-weaknesses"
                    >
                      resistance
                    </Link>{" "}
                    to lightning damage.
                  </span>
                </li>
                <li>
                  <span>
                    <i>Earth:</i>{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#resistances-and-weaknesses"
                    >
                      resistance
                    </Link>{" "}
                    to physical damage.
                  </span>
                </li>
                <li>
                  <span>
                    <i>Fire:</i> <ToolTip preset="night" /> and{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#resistances-and-weaknesses"
                    >
                      resistance
                    </Link>{" "}
                    to fire damage.
                  </span>
                </li>
                <li>
                  <span>
                    <i>Ice:</i> you ignore movement penalties from difficult
                    zones, and{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#resistances-and-weaknesses"
                    >
                      resistance
                    </Link>{" "}
                    to cold damage.
                  </span>
                </li>
                <li>
                  <span>
                    <i>Water:</i> swim speed equal to your land speed or
                    increase your current swim speed by +1, and{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#resistances-and-weaknesses"
                    >
                      resistance
                    </Link>{" "}
                    to fire damage.
                  </span>
                </li>
              </ul>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.emergent-primordial.unleash-primordial-fury",
      level: 8,
      card: {
        name: "Unleash Primordial Fury",
        actType: "Action",
        descriptor:
          "Elemental energy explodes from your form in a devastating display of primordial power.",
        frequency: "Encounter",
        keywords: "Escalation, Magical, Range",
        target: "All enemies within 1 zone",
        defense: "Guard",
        damage:
          "3 damage per your tier. The damage type and success effect matches your elemental realm: cold (ice), fire (fire), lightning (air), or physical (earth, water)",
        success: (
          <span>
            <Link className="internal-link" to="/conditions#seized">
              seized
            </Link>{" "}
            (next turn ends; ice), 1{" "}
            <Link className="internal-link" to="/rules/combat#ongoing-damage">
              ongoing
            </Link>{" "}
            fire damage per your tier (fire),{" "}
            <Link className="internal-link" to="/conditions#dazed">
              dazed
            </Link>{" "}
            (next turn ends; air),{" "}
            <Link className="internal-link" to="/conditions#prone">
              prone
            </Link>{" "}
            (earth, water)
          </span>
        ),
      },
    },
    {
      id: "archetype.emergent-primordial.primordial-aura",
      level: 10,
      name: "Primordial Aura",
      body: (
        <p>
          Your zone becomes a{" "}
          <Link className="internal-link" to="/rules/combat#zone-types">
            dangerous zone
          </Link>{" "}
          (1 damage per your tier of the same damage type as unleash primordial
          fury) only for your enemies.
        </p>
      ),
    },
    {
      id: "archetype.emergent-primordial.birth-of-elemental-titan",
      level: 10,
      name: "Birth of Elemental Titan",
      body: (
        <p>
          You emerge as an elemental primordial. If you are killed, you return
          to life after 1d10 days in your chosen elemental realm and can easily
          travel back to wherever realm you were when you died. At the end of
          your adventures, you fully transform into your primordial form but can
          shapeshift back into your lesser mortal form. You make your home in
          your chosen elemental realm and begin your dominion of its denizens.
        </p>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;

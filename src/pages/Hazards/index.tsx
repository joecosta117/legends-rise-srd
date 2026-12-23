import Bestiary from "../../components/Bestiary";
import "./index.scss";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import hazards from "../../content/bestiary/hazards";
import { hazardEntry } from "../../components/Bestiary/hazardEntry";
import Hazard from "../../components/Hazard";
import { Link } from "react-router-dom";

const HazardList = hazards.map(hazardEntry);

function Hazards() {
  return (
    <div className="hazards">
      <div className="hazards-content">
        <h1 id="rules">Hazards</h1>
        <p>
          When building encounters, carefully consider how many enemies to use
          as hazards are best alongside regular monsters.
        </p>

        <InfoAccordion id="rules/reading-hazard-entries"
          title="Reading Hazard Entries"
          content={
            <div>
              <p>
                Each hazard entry begins with its name, tier, and threat level.
                A brief description of the danger precedes the stat block, which
                lists the hazard's countdown die, proficiency bonus, consequence,
                and special abilities.
              </p>
              <Hazard
                name="Hazard Example"
                countdown="d4"
                tier="1"
                threat="Standard"
                consequence="2 necrotic damage"
                actions={[
                  {
                    // basic: true,
                    name: "Siphon Life",
                    keywords: "magical",
                    target: <span>1d4+1 enemies within the hazard's zone</span>,
                    defense: "Spirit",
                    damage: "1 necrotic damage",
                    success: (
                      <span>
                        <Link
                          className="internal-link"
                          to="/conditions#hindered"
                        >
                          hindered
                        </Link>{" "}
                        (next turn ends)
                      </span>
                    ),
                  },
                ]}
              />
              <h3 className="header" style={{ marginTop: "15px" }}>
                General Statistics
              </h3>
              <p>
                In the top section of a hazard's entry, you will find general
                information on the hazard:
              </p>
              <ul>
                <li>
                  <span>
                    <b>Countdown Die:</b> The size of the hazard's countdown die
                    before it is defeated.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Proficiency Bonus:</b> Will be abbreviated as PB. Add
                    this bonus to all attack rolls the hazard makes.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Consequence:</b> When a hero gets a failure or partial
                    success on a skill roll against the hazard, they take the
                    stated damage.
                  </span>
                </li>
              </ul>

              <h3 className="header">Special Abilities</h3>
              <p>
                On the bottom half of a hazard's entry, you'll find the hazard's
                special action they take on their turn. Remember hazards don't
                have maneuvers or reactions, and instead take a single action on
                their turn. Unlike monsters, hazards can't use basic actions.
              </p>
            </div>
          }
        />

        <Bestiary kind="hazards" entries={HazardList}>
          {(
            { name, statBlock, tier, threat, description, secondaryMonster },
            link,
          ) => (
            <PowerAccordion
              {...link}
              variant="info"
              lazy
              subtitle={[
                `Tier ${tier}`,
                threat !== "Standard" && threat,
                "Hazard",
              ]
                .filter(Boolean)
                .join(" ")}
              title={name}
              content={
                <div>
                  <p className="bestiary__description">{description}</p>
                  {statBlock}
                  {secondaryMonster && (
                    <div style={{ marginTop: "20px" }}>{secondaryMonster}</div>
                  )}
                </div>
              }
            />
          )}
        </Bestiary>
      </div>
    </div>
  );
}

export default Hazards;

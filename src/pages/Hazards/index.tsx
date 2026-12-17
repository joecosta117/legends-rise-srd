import { Filter, RotateCcw } from "lucide-react";
import "./index.scss";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { cloneElement } from "react";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import Dropdown from "../../components/Dropdown";
import { useState, JSX } from "react";
import useSortedEntries from "../../utils/useSortedEntries";
import Pagination from "../../components/Pagination";
import HazardList from "./hazardList";
import Hazard from "../../components/Hazard";
import { Link } from "react-router-dom";

interface SortedHazardsProps {
  name: string;
  tier: string;
  description: string;
  threat: string;
  statBlock: JSX.Element;
  secondaryMonster?: JSX.Element;
}

function Hazards() {
  const [sortNameOrder, setSortNameOrder] = useState<"asc" | "desc">("asc");
  const [sortTierOrder, setSortTierOrder] = useState<"asc" | "desc" | "">("");
  const [tierFilter, setTierFilter] = useState("");
  const [threatFilter, setThreatFilter] = useState("");
  const [filteredHazards, setFilteredHazards] =
    useState<SortedHazardsProps[]>(HazardList);
  const currentHazards = useSortedEntries(
    filteredHazards,
    sortNameOrder,
    sortTierOrder,
  );

  const [currentPage, setCurrentPage] = useState(1);
  const hazardsPerPage = 20;
  // Calculate the hazards to display based on the current page
  const indexOfLastHazard = currentPage * hazardsPerPage;
  const indexOfFirstHazard = indexOfLastHazard - hazardsPerPage;
  const currentHazardToDisplay = currentHazards.slice(
    indexOfFirstHazard,
    indexOfLastHazard,
  );

  // Tier Filter Logic
  function handleTierFilter(label: string) {
    setTierFilter(label);
  }
  const tierDropdownItems = [
    { label: "-", onClick: handleTierFilter },
    { label: "Tier 1", onClick: handleTierFilter },
    { label: "Tier 2", onClick: handleTierFilter },
    { label: "Tier 3", onClick: handleTierFilter },
  ];

  // Threat Filter Logic
  function handleThreatFilter(label: string) {
    setThreatFilter(label);
  }
  const threatDropdownItems = [
    { label: "Standard", onClick: handleThreatFilter },
    { label: "Major", onClick: handleThreatFilter },
  ];

  function handleNameSort() {
    setSortNameOrder(sortNameOrder === "asc" ? "desc" : "asc");
  }
  function handleTierSort() {
    setSortTierOrder(sortTierOrder === "asc" ? "desc" : "asc");
  }

  // FILTER functions
  function filterHazards() {
    const newHazardsList = HazardList.filter((hazard) => {
      const matchesTierFilter =
        !tierFilter ||
        tierFilter === "-" ||
        hazard.tier === tierFilter.charAt(tierFilter.length - 1);
      const matchesThreatFilter =
        !threatFilter || threatFilter === "-" || hazard.threat === threatFilter;

      return matchesTierFilter && matchesThreatFilter;
    });

    setFilteredHazards(newHazardsList);
    setSortNameOrder("asc");
    setCurrentPage(1); // Reset to the first page after filtering
  }

  function resetFilters() {
    setTierFilter("-");
    setThreatFilter("-");
    setCurrentPage(1); // Reset to the first page after filtering
  }

  return (
    <div className="hazards">
      <div className="hazards-content">
        <h1>Hazards</h1>
        <p>
          When building encounters, carefully consider how many enemies to use
          as hazards are best alongside regular monsters.
        </p>

        <InfoAccordion
          title="Reading Hazard Entries"
          content={
            <div>
              <p>
                Each hazard entry begins with its name, tier, and threat level.
                Each hazard also has a brief description of the danger. Their
                stat block provides essential information such as their TN and
                special abilities.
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
                    <b>TN:</b> The TN for skill rolls made against the hazard.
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

        <div className="filters">
          <div className="filters__section">
            <Dropdown
              label="Tier"
              items={tierDropdownItems}
              startLabel="All"
              type="tier"
              selected={tierFilter}
            />
          </div>
          <div className="filters__section">
            <Dropdown
              label="Threat"
              items={threatDropdownItems}
              startLabel="All"
              type="threat"
              selected={threatFilter}
            />
          </div>

          <div className="filters__button-container">
            <button className="button button--primary" onClick={filterHazards}>
              <Filter size={17} aria-hidden="true" /> Apply Filters
            </button>
            <button className="button button--tertiary" onClick={resetFilters}>
              <RotateCcw size={17} aria-hidden="true" /> Reset Filters
            </button>
          </div>
        </div>

        <div className="monsters-content__monster-section">
          <div className="sorters">
            <button
              className="button button--tertiary"
              onClick={handleNameSort}
            >
              Name Sort
              <span
                className={`sort__arrow${sortNameOrder === "asc" ? "--active" : ""}`}
              >
                ▲
              </span>
              <span
                className={`sort__arrow${sortNameOrder === "desc" ? "--active" : ""}`}
              >
                ▼
              </span>
            </button>

            {!tierFilter || tierFilter === "-" ? (
              <button
                className="button button--tertiary"
                onClick={handleTierSort}
              >
                Tier Sort
                <span
                  className={`sort__arrow${sortTierOrder === "asc" ? "--active" : ""}`}
                >
                  ▲
                </span>
                <span
                  className={`sort__arrow${sortTierOrder === "desc" ? "--active" : ""}`}
                >
                  ▼
                </span>
              </button>
            ) : (
              <button className="button button--tertiary" disabled>
                Tier Sort
                <span className={`sort__arrow--active`}>▲</span>
                <span className={`sort__arrow`}>▼</span>
              </button>
            )}
          </div>

          {currentHazardToDisplay.map(
            ({
              name,
              statBlock,
              tier,
              threat,
              description,
              secondaryMonster,
            }) => (
              <div className="bestiary" key={name}>
                <PowerAccordion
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
                      <p className="monsters-content__description">
                        {description}
                      </p>
                      {cloneElement(statBlock, {
                        embedded: statBlock.props.name === name,
                      })}
                      {secondaryMonster && (
                        <div style={{ marginTop: "20px" }}>
                          {secondaryMonster}
                        </div>
                      )}
                    </div>
                  }
                />
              </div>
            ),
          )}
        </div>

        <Pagination
          totalItems={currentHazards.length}
          count={hazardsPerPage}
          curPage={currentPage}
          setPage={setCurrentPage}
        />
      </div>
    </div>
  );
}

export default Hazards;

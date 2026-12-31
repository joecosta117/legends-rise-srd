import { field, statblockAbility } from "../../components/Monster/clipboard";
import { clipboardContent } from "../../utils/clipboardContent";
import "../../components/AbilityCard/card.scss";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import "../../components/Accordion/choice.scss";
import CopyButton from "../../components/CopyButton";
import type { MonsterStats, Role } from "../../content/monsterCreation";
import { monsterFeatures } from "../../content/monsterFeatures";
import "./suggestions.scss";

// Keep rule destinations in rich notes when the page uses icons or tooltips.
const modifierRule = "/rules/rolling#rules/fortunes-and-misfortunes";
const inlineLinks = new Map([
  ["+1 Fortune", modifierRule],
  ["+1 Misfortune", modifierRule],
  ["shaken", "/rules/combat#shaken"],
  ["regeneration", "/rules/combat#rules/regeneration"],
]);

function FeatureList({ role, stats }: { role: Role; stats?: MonsterStats }) {
  return (
    <div className="feature-list power-card">
      {stats && (
        <p>
          Adapt these {role} examples to any role. The recommended allowance for
          this monster is{" "}
          <strong>
            {stats.features} major{" "}
            {stats.features === 1 ? "feature" : "features"}
          </strong>
          .
        </p>
      )}
      {monsterFeatures[role].map(
        ({ name, type, rules, guidance, examples }) => {
          const resolved = rules(stats);
          const { content, fields } =
            "fields" in resolved
              ? resolved
              : {
                  content: resolved,
                  fields:
                    type === "Maneuver" ? { effect: resolved } : undefined,
                };
          const note =
            typeof guidance === "function" ? guidance(stats) : guidance;
          return (
            <section key={name} className="feature-example">
              <h5>
                {name} <span>{type}</span>
              </h5>
              <div className="feature-rules">{content}</div>
              {note && <div className="feature-guidance">{note}</div>}
              {(examples || stats) && (
                <div className="feature-tools">
                  {examples && <span>See {examples}</span>}
                  {stats && (
                    <CopyButton
                      key={stats.tier + stats.threat}
                      label="Copy Feature"
                      name={name}
                      content={() =>
                        clipboardContent(
                          fields
                            ? statblockAbility({ name, ...fields })
                            : field(name, content),
                          window.location.origin,
                          undefined,
                          inlineLinks,
                        )
                      }
                    />
                  )}
                </div>
              )}
            </section>
          );
        },
      )}
    </div>
  );
}

export default function SuggestedFeatures(
  props: { role: Role } | { stats: MonsterStats },
) {
  const stats = "stats" in props ? props.stats : undefined;
  const role = "role" in props ? props.role : props.stats.role;
  // Minions have no role. Keep the accordion mounted to retain its open state.
  return (
    <div className="feature-suggestions" hidden={!role}>
      <PowerAccordion
        variant="info"
        lazy
        title={
          stats ? "Suggested Major Features (5)" : role + " Major Features (5)"
        }
        content={role && <FeatureList role={role} stats={stats} />}
      />
    </div>
  );
}

import type { ConfiguredAttack } from "../../character/equipment";
import type { StrikeOverrides } from "../../character/model";
import { strike } from "../../content/combat/strike";
import { InfoAccordion } from "../Accordion/InfoAccordion";
import Dropdown from "../Dropdown";

export type StrikeFields = Omit<StrikeOverrides, "damageAdjustment"> & {
  damageAdjustment?: string;
};

export default function StrikeEditor({
  fields,
  change,
  count,
  invalid,
  defaults,
  profile,
  authored,
  groupBonus,
}: {
  fields: StrikeFields;
  change: (next: StrikeFields) => void;
  count: number;
  invalid: boolean;
  defaults?: ConfiguredAttack;
  profile?: ConfiguredAttack;
  authored: string[];
  groupBonus?: string;
}) {
  const card = profile?.card;
  const defense = defaults?.card.defense ?? strike.card.defense;
  const critical = defaults?.criticalEffect ?? groupBonus;
  return (
    <>
      <InfoAccordion
        title={count ? `Strike Overrides · ${count}` : "Strike Overrides"}
        content={
          <div className="strike-fields">
            <small>
              Customize the generated Strike without changing the weapon type.
              Leave fields blank to use the defaults.
            </small>
            <div className="gear-fields">
              <label>
                <span className="field-label">Damage Adjustment</span>
                <input
                  className="field-control"
                  type="text"
                  placeholder="0"
                  aria-invalid={invalid}
                  value={fields.damageAdjustment ?? ""}
                  onChange={(e) =>
                    change({ ...fields, damageAdjustment: e.target.value })
                  }
                />
              </label>
              <label>
                <span className="field-label">Damage Type Override</span>
                <input
                  className="field-control"
                  placeholder={defaults?.damage?.type}
                  value={fields.damageType ?? ""}
                  onChange={(e) =>
                    change({ ...fields, damageType: e.target.value })
                  }
                />
              </label>
            </div>
            <small>
              Damage adjustments apply after tier scaling. Use whole numbers
              such as +1 or −2.
            </small>
            <label>
              <span className="field-label">Target Override</span>
              <textarea
                className="field-control"
                rows={2}
                placeholder={defaults?.card.target}
                value={fields.target ?? ""}
                onChange={(e) => change({ ...fields, target: e.target.value })}
              />
            </label>
            <div className="gear-fields">
              <label>
                <span className="field-label">Keywords Override</span>
                <input
                  className="field-control"
                  placeholder={defaults?.card.keywords}
                  value={fields.keywords ?? ""}
                  onChange={(e) =>
                    change({ ...fields, keywords: e.target.value })
                  }
                />
              </label>
              <Dropdown
                label="Attack Defense Override"
                type="strike-defense"
                startLabel="Default"
                selected={fields.defense ?? "Default"}
                items={([undefined, "Guard", "Spirit"] as const).map(
                  (value) => ({
                    label: value ?? "Default",
                    onClick: () => change({ ...fields, defense: value }),
                  }),
                )}
              />
            </div>
            <small>
              Separate keywords with commas. Default defense is {defense}.
            </small>
            <label>
              <span className="field-label">
                Weapon Group Critical Effect Override
              </span>
              <textarea
                className="field-control"
                rows={2}
                value={fields.criticalEffect ?? ""}
                onChange={(e) =>
                  change({ ...fields, criticalEffect: e.target.value })
                }
              />
            </label>
            <small>
              {critical && <>Default · {critical}. </>}Replacing the group
              effect also removes any group damage bonus.
            </small>
            <label>
              <span className="field-label">Additional Effect</span>
              <textarea
                className="field-control"
                rows={2}
                placeholder="Add to any existing effects"
                value={fields.additionalEffect ?? ""}
                onChange={(e) =>
                  change({ ...fields, additionalEffect: e.target.value })
                }
              />
            </label>
            <button
              type="button"
              className="button button--tertiary"
              onClick={() => change({})}
            >
              Reset Strike Overrides
            </button>
          </div>
        }
      />
      {invalid && (
        <small role="alert">
          Strike Overrides requires a whole number for Damage Adjustment.
        </small>
      )}
      {authored.length > 0 && (
        <small>
          Saved attack text takes priority for {authored.join(", ")}. Damage
          adjustments won’t change those outcomes.
        </small>
      )}
      {profile && card && !invalid && (
        <div
          className="gear-detail strike-preview"
          role="group"
          aria-label="Generated Strike"
        >
          <div>
            <b>Generated Strike</b> · {profile.training}
          </div>
          <div>
            {profile.properties} · {profile.range}
          </div>
          <div>Keywords · {card.keywords}</div>
          <div>Target · {card.target}</div>
          <div>Attack vs {card.defense ?? strike.card.defense}</div>
          <div>
            Critical · {card.critical}
            {profile.criticalEffect && <> · {profile.criticalEffect}</>}
          </div>
          <div>
            Success · {card.success} · <span>Failure · {card.failure}</span>
          </div>
          {card.partial && <div>Partial · {card.partial}</div>}
          {card.partialOrLower && (
            <div>Partial or Lower · {card.partialOrLower}</div>
          )}
          {card.effect && <div>Effect · {card.effect}</div>}
        </div>
      )}
    </>
  );
}

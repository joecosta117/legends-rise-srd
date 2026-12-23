import { useState } from "react";
import Dropdown from "../../components/Dropdown";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { entries } from "../BattleSpells/traditions";
import type { MythicalSelection } from "../../character/mythicalTalents";

type Magic = Extract<MythicalSelection, { contentId: "mythical.magic" }>;
export default function MythicalSpell({
  pick,
  select,
}: {
  pick: Magic;
  select: (pick: Magic) => void;
}) {
  const [tradition, setTradition] = useState(pick.spellId?.split(".")[1]);
  const group = entries.find((e) => e.id === tradition);
  return (
    <>
      <Dropdown
        label="Browse Battle Spells"
        type="mythical-tradition"
        startLabel="Choose a Tradition"
        selected={group?.title}
        items={entries.map((e) => ({
          label: e.title,
          onClick: () => setTradition(e.id),
        }))}
      />
      {group?.tiers.flat().map(({ definition, spell }) => (
        <PowerAccordion
          key={definition.id}
          lazy
          variant="talent"
          title={definition.name}
          subtitle={"Tier " + definition.tier}
          actType={definition.actionType}
          content={spell}
          footer={
            <div>
              {pick.spellId === definition.id ? (
                "Selected"
              ) : (
                <button
                  className="button button--secondary"
                  aria-label={"Choose " + definition.name}
                  onClick={() =>
                    select({
                      ...pick,
                      spellId: definition.id as Magic["spellId"],
                    })
                  }
                >
                  Choose
                </button>
              )}
            </div>
          }
        />
      ))}
    </>
  );
}

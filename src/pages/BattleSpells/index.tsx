import "./index.scss";
import { useState } from "react";
import SpellAccordion from "../../components/Accordion/SpellAccordion";
import CollectionSearch from "../../components/CollectionSearch";
import {
  collectionId,
  useCollectionTarget,
} from "../../utils/useCollectionTarget";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import "../../components/Accordion/choice.scss";
import { useNavigate, useLocation } from "react-router-dom";

import removeParenthesisPart from "../../utils/removeParenthesisPart";
import {
  arcaneSpells,
  deathSpells,
  earthSpells,
  enchantmentSpells,
  eldritchSpells,
  fireSpells,
  gravitySpells,
  lightSpells,
  holySpells,
  iceSpells,
  illusionSpells,
  lifeSpells,
  natureSpells,
  protectionSpells,
  shadowSpells,
  teleportationSpells,
  timeSpells,
  toxicSpells,
  unholySpells,
  warSpells,
  waterSpells,
} from "./battle-spells";

import AbilityCard from "../../components/AbilityCard";
import { airSpells } from "../../content/spells/air";
import type { BattleSpell } from "../../content/spells/types";

function spellTiers(spells: readonly BattleSpell[]) {
  return Array.from(
    { length: Math.max(...spells.map((s) => s.tier)) + 1 },
    (_, tier) =>
      spells
        .filter((s) => s.tier === tier)
        .map(({ name, actionType, anchor, card, supplement }) => {
          const ability = <AbilityCard accordion {...card} />;
          return {
            title: name + " (" + actionType + ")",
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

const entries = [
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
    tiers: arcaneSpells,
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
    tiers: deathSpells,
  },
  {
    id: "earth",
    title: "Earth Tradition",
    description: (
      <p>The earth tradition channels the power of the ground and mountains.</p>
    ),
    tiers: earthSpells,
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
    tiers: eldritchSpells,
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
    tiers: enchantmentSpells,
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
    tiers: fireSpells,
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
    tiers: gravitySpells,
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
    tiers: holySpells,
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
    tiers: iceSpells,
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
    tiers: illusionSpells,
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
    tiers: lifeSpells,
  },
  {
    id: "light",
    title: "Light Tradition",
    description: (
      <p>The light tradition channels the power of stars and sun.</p>
    ),
    tiers: lightSpells,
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
    tiers: natureSpells,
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
    tiers: protectionSpells,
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
    tiers: shadowSpells,
  },
  {
    id: "teleportation",
    title: "Teleportation Tradition",
    description: (
      <p>Students of the teleportation tradition prefer to travel in style.</p>
    ),
    tiers: teleportationSpells,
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
    tiers: timeSpells,
  },
  {
    id: "toxic",
    title: "Toxic Tradition",
    description: (
      <p>
        The toxic tradition manipulates the dangerous power of poison and acid.
      </p>
    ),
    tiers: toxicSpells,
  },
  {
    id: "unholy",
    title: "Unholy Tradition",
    description: (
      <p>
        The unholy tradition calls upon the dark powers of the lower realms.
      </p>
    ),
    tiers: unholySpells,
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
    tiers: warSpells,
  },
  {
    id: "water",
    title: "Water Tradition",
    description: (
      <p>The water tradition channels the power of the rivers and oceans.</p>
    ),
    tiers: waterSpells,
  },
];
export default function BattleSpells() {
  const { key, hash } = useLocation();
  return <Collection key={key + hash} />;
}
function Collection() {
  const target = useCollectionTarget();
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const navigate = useNavigate();
  function handleRules() {
    navigate("/rules/magic");
  }

  const [manual, setManual] = useState(() => new Set([target.split("-")[0]]));
  const results = entries.flatMap((entry) => {
    const all = entry.title.toLowerCase().includes(query);
    const tiers = entry.tiers.map((tier) =>
      all
        ? tier
        : tier.filter(({ title }) =>
            removeParenthesisPart(title).toLowerCase().includes(query),
          ),
    );
    return tiers.some((tier) => tier.length) ? [{ ...entry, tiers }] : [];
  });

  return (
    <div className="spells">
      <div className="spells-content">
        <h1 id="rules">Battle Spells</h1>
        <p>
          Exploding fireballs to decimate foes or healing a fallen foe after
          they take a mortal blow are all examples of battle spells. Battle
          spells tend to be powerful effects used primarily in combat to cause
          harm to enemies or protect allies. Battle spells are tiered by spell
          tier and categorized by magic traditions.
        </p>
        <button
          style={{ marginBottom: "25px" }}
          className="button button--secondary"
          onClick={handleRules}
        >
          Magic Rules
        </button>
        <CollectionSearch
          label="Search spells or traditions"
          value={search}
          onChange={setSearch}
          empty={!results.length}
        />
        <h2>Magic Traditions</h2>
        {results.map(({ id, title, description, tiers }) => (
          <PowerAccordion
            key={id + ":" + query}
            id={id}
            title={title}
            variant="style"
            stacked
            lazy
            open={!!query || manual.has(id)}
            onToggle={(expanded) => {
              if (query) return;
              setManual((previous) => {
                const next = new Set(previous);
                if (expanded) next.add(id);
                else next.delete(id);
                return next;
              });
            }}
            content={
              <div className="choice-body tradition">
                {description}
                {tiers.map(
                  (tier, index) =>
                    tier.length > 0 && (
                      <div key={index}>
                        <h3>Tier {index} Battle Spells</h3>
                        {tier.map((row) => {
                          const { title, spell, actType } = row;
                          const spellId =
                            "anchor" in row && typeof row.anchor === "string"
                              ? row.anchor
                              : id +
                                "-" +
                                collectionId(removeParenthesisPart(title));
                          return (
                            <SpellAccordion
                              key={spellId}
                              id={spellId}
                              open={!query && target === spellId}
                              stacked
                              title={title}
                              content={spell}
                              actType={actType}
                            />
                          );
                        })}
                      </div>
                    ),
                )}
              </div>
            }
          />
        ))}
      </div>
    </div>
  );
}

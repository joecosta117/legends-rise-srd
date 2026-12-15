import "./index.scss";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { getHash, removeHash } from "../../utils/getPath";
import Accordion from "../../components/Accordion";
import { useNavigate } from "react-router-dom";
import { ritualSpells } from "./ritual-spells";
import removeParenthesisPart from "../../utils/removeParenthesisPart";

function RitualSpells() {
  const [selectedSpell, setSelectedSpell] = useState("");
  const spellRefs = useRef<{
    [key: string]: HTMLDivElement | null | undefined;
  }>({});

  useEffect(() => {
    const hash = getHash();
    const hashArr = hash.trim().split("-") as Array<String>;

    if (hashArr.length > 1) {
      hashArr.shift();
      const spellName = hashArr.join(" ");
      setSelectedSpell(spellName);
    }
  }, []);

  useLayoutEffect(() => {
    if (selectedSpell) {
      Object.entries(spellRefs.current).forEach(([key, ref]) => {
        if (ref && key.includes(selectedSpell.toLowerCase())) {
          setTimeout(() => {
            ref.scrollIntoView({ behavior: "smooth", block: "center" });
            removeHash();
          }, 500);
        }
      });
    }
  }, [selectedSpell]);

  const isOpen = (name: string) => {
    if (selectedSpell) {
      const spellName = removeParenthesisPart(name).toLocaleLowerCase();
      return selectedSpell === spellName;
    }
  };

  const navigate = useNavigate();
  function handleRules() {
    navigate("/rules/magic");
  }

  return (
    <div className="spells">
      <div className="spells-content">
        <h1>Ritual Spells</h1>
        <p>
          Scrying on a distant foe or speaking with animals are examples of
          ritual spells. These spells tend to take a long time to cast and might
          cost gold in order to produce powerful and lasting magical effects.
          Like battle spells, ritual spells are ranked by tier.
        </p>
        <button className="link-button" onClick={handleRules}>
          MAGIC RULES
        </button>

        <div id="tier3">
          <h2>Tier 3 Ritual Spells</h2>
          <p>Below are all ritual spells of this spell tier.</p>
          {ritualSpells[0].map(({ title, spell, actType }, index) => (
            <Accordion
              open={isOpen(title)}
              key={index}
              stacked
              title={title}
              content={spell}
              type="spell"
              actType={actType}
              //@ts-ignore
              ref={(el) =>
                (spellRefs.current[title.toLowerCase()] = el?.querySelector(
                  ".accordion__content",
                ))
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default RitualSpells;

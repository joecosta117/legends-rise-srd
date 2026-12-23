import { useEffect, useRef, useState } from "react";
import { DicePanel, DiceRoller } from "../DiceRoller";
import { useSharing } from "../DiceRoller/sharing";
import {
  formula,
  modifiers,
  rollDice,
  type Roll,
} from "../../pages/CharacterSheet/dice";

// Only one bestiary route mounts at a time. Retain its last settings and
// result across route changes, without writing dice history to storage.
let session = {
  bonus: 2,
  proficient: true,
  fortune: 0,
  misfortune: 0,
  latest: undefined as { result: Roll } | undefined,
};

export default function GMRoller() {
  const dialog = useRef<HTMLDialogElement>(null);
  const sharing = useSharing("legends-rise.gm.roll20");
  const [state, setState] = useState(session);
  useEffect(() => {
    session = state;
  }, [state]);
  const { bonus, proficient, fortune, misfortune } = state;
  const options = modifiers(proficient ? bonus : 0, fortune, misfortune);
  function roll() {
    const result = rollDice(options);
    setState({ ...state, latest: { result } });
    sharing.publish(
      "GM",
      "GM Roll",
      "GM Roll",
      [["Formula", formula(result)]],
      result,
    );
  }
  return (
    <div className="gmRoller">
      <DicePanel dialog={dialog} collapsible>
        <DiceRoller
          {...state}
          options={options}
          sharing={sharing}
          roll={roll}
          setProficient={(proficient) => setState({ ...state, proficient })}
          setFortune={(fortune) => setState({ ...state, fortune })}
          setMisfortune={(misfortune) => setState({ ...state, misfortune })}
        >
          <div className="gmBonus" role="group" aria-label="Proficiency bonus">
            {[2, 4, 6].map((value) => (
              <button
                key={value}
                type="button"
                className={
                  "button " +
                  (bonus === value ? "button--primary" : "button--secondary")
                }
                aria-pressed={bonus === value}
                onClick={() => setState({ ...state, bonus: value })}
              >
                +{value}
              </button>
            ))}
          </div>
        </DiceRoller>
      </DicePanel>
    </div>
  );
}

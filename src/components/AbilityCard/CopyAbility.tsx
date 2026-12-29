import { useContext } from "react";
import CopyButton from "../CopyButton";
import { PrintModifiers } from "../Modifier/printContext";
import { AbilityContext } from "./context";
import { abilityClipboard, type ClipboardAbility } from "./abilityClipboard";
import "./copy.scss";

type Props = Omit<ClipboardAbility, "name" | "details" | "upgrades"> & {
  name?: string;
  accordion?: boolean;
};

export default function CopyAbility({
  name,
  actType,
  accordion,
  ...ability
}: Props) {
  const context = useContext(AbilityContext);
  const owner = accordion ? context : null;
  const title = name ?? owner?.name;
  const printing = useContext(PrintModifiers);
  if (printing || !title) return null;
  return (
    <div className="ability-copy">
      <CopyButton
        label="Copy Ability"
        name={title}
        content={() =>
          abilityClipboard({
            ...ability,
            name: title,
            actType: actType ?? owner?.actType,
            details: owner?.details?.(),
            upgrades: owner?.upgrades,
            card: {
              ...ability.card,
              frequency: ability.card.frequency || owner?.frequency,
            },
          })
        }
      />
    </div>
  );
}

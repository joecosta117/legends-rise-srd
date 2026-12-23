import CopyButton from "../CopyButton";
import type { MonsterDefinition } from "../../content/bestiary/types";
import { statblockClipboard, type Block } from "./statblockClipboard";

export default function CopyStatblock({
  block,
  additional,
}: {
  block: Block;
  additional?: readonly MonsterDefinition[];
}) {
  return (
    <CopyButton
      label="Copy Statblock"
      name={block.name}
      content={() =>
        statblockClipboard(block, window.location.origin, additional)
      }
    />
  );
}

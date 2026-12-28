import CopyButton from "../CopyButton";
import type { MonsterDefinition } from "../../content/bestiary/types";
import {
  statblockClipboard,
  type Block,
  type BlockOptions,
} from "./statblockClipboard";

export default function CopyStatblock({
  block,
  additional,
  ...options
}: BlockOptions & {
  block: Block;
  additional?: readonly MonsterDefinition[];
}) {
  return (
    <CopyButton
      label="Copy Statblock"
      name={block.name}
      content={() =>
        statblockClipboard(block, window.location.origin, additional, options)
      }
    />
  );
}

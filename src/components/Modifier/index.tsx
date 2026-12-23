import React, { useContext } from "react";
import misfortune from "../../assets/misfortune-icon-v2.png";
import fortune from "../../assets/fortune-icon-v2.png";
import "./index.scss";
import { modifierName } from "../../utils/inlineRuleLabel";
import { PrintModifiers } from "./printContext";

interface ModifierProps {
  type: string;
  count?: string;
}

function PrintedModifier({ count, type }: ModifierProps) {
  return (
    <strong className="paper-modifier">
      {count}
      {modifierName(type)}
    </strong>
  );
}

const Modifier: React.FC<ModifierProps> = ({ type, count }) => {
  const finalCount = count ? `+${count} ` : "";

  if (useContext(PrintModifiers)) {
    return <PrintedModifier count={finalCount} type={type} />;
  }
  return (
    <span id="modifier">
      <b>
        {finalCount}
        <img
          className="icon"
          src={type === "f" ? fortune : misfortune}
          alt="modifier icon"
        />
      </b>
    </span>
  );
};

export default Modifier;

const transformEffect = (effect: string) => {
  const fortuneRegex = /(\+?\d*)\s*(fortune)/gi;
  const misfortuneRegex = /(\+?\d*)\s*(misfortune)/gi;

  return effect.split(" ").map((word, index, array) => {
    if (misfortuneRegex.test(word)) {
      return (
        <span key={index}>
          <img className="icon" src={misfortune} alt="misfortune icon" />{" "}
        </span>
      );
    } else if (fortuneRegex.test(word)) {
      return (
        <span key={index}>
          <img className="icon" src={fortune} alt="fortune icon" />{" "}
        </span>
      );
    } else if (
      array[index + 1] === "fortune" ||
      array[index + 1] === "misfortune"
    ) {
      return (
        <span key={index}>
          <b>{word}</b>{" "}
        </span>
      );
    } else {
      return <span key={index}>{word} </span>;
    }
  });
};

// Keep the original punctuation and group each signed count with its label.
export function ModifierText({ text }: { text: string }) {
  if (!useContext(PrintModifiers)) return transformEffect(text);
  return text
    .split(/((?:[+-]?\d+\s*|\b)(?:mis)?fortune\b)/i)
    .map((part, index) => {
      if (index % 2 === 0) return part;
      const count = part.replace(/(?:mis)?fortune$/i, "").trim();
      return (
        <PrintedModifier
          key={index}
          count={count && count + " "}
          type={/misfortune$/i.test(part) ? "mf" : "f"}
        />
      );
    });
}

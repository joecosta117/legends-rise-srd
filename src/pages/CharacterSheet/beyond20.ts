import { useEffect, useState, useSyncExternalStore } from "react";
import {
  beyond20Detected,
  subscribeBeyond20,
} from "../../utils/beyond20Detection";
import {
  abilityTitle,
  abilityFields,
  type SharedAbility,
} from "./abilityMessage";
import { breakdown, type Roll } from "./dice";

const key = "legends-rise.roll20";
type Sharing = "off" | "card" | "text";

function preference(): Sharing {
  try {
    const value = localStorage.getItem(key);
    if (value === "card" || value === "text") return value;
  } catch {
    // Storage may be blocked. Local rolls must still work.
  }
  return "off";
}

// Only literal names may enter chat, including the speaker metadata.
// Exclude macro, command, template, link and inline dice syntax.
function chatName(value: string, fallback: string) {
  return (
    value
      .replace(/[^\p{L}\p{M}\p{N}'’ .-]+/gu, " ")
      .replace(/ +/g, " ")
      .slice(0, 80)
      .trim() || fallback
  );
}

// Use literal, visually similar punctuation rather than HTML entities that
// Roll20 could decode into a second command, macro or template field.
function literal(text: string) {
  return text
    .replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, " ")
    .replace(/[{}[\]<>@#%&|\\/$~`*_]/g, (char) =>
      String.fromCharCode(char.charCodeAt(0) + 0xfee0),
    );
}

function sendChat(hero: string, name: string, message: string) {
  const request = {
    action: "roll",
    type: "chat-message",
    character: {
      name: hero,
      source: "Legends Rise",
      type: "Character",
      url: location.origin + location.pathname,
    },
    name,
    message,
    roll: 0,
    advantage: 0,
    whisper: 0,
  };
  document.dispatchEvent(
    new CustomEvent("Beyond20_SendMessage", { detail: [request] }),
  );
}

export function useRollSharing(heroName: string) {
  const detected = useSyncExternalStore(subscribeBeyond20, beyond20Detected);
  const [mode, setMode] = useState(preference);
  const [unsaved, setUnsaved] = useState(false);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) {
        setMode(preference());
        setUnsaved(false);
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function change(next: Sharing) {
    setMode(next);
    try {
      localStorage.setItem(key, next);
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  }

  const enabled = detected && mode !== "off";

  function publish(ability: SharedAbility | string | undefined, result?: Roll) {
    if (!enabled) return;
    const hero = chatName(heroName, "Unnamed Hero");
    const name = chatName(
      typeof ability === "object" ? abilityTitle(ability) : (ability ?? ""),
      "d20 Roll",
    );
    const title =
      hero + " • " + name + (result?.rerolls.length ? " • Hero Point" : "");
    const fields =
      typeof ability === "object" ? abilityFields(ability, !result) : [];
    if (mode === "text") {
      const parts = ["Legends Rise", title];
      if (result) parts.push(breakdown(result) + " = " + result.total);
      for (const [label, value] of fields)
        parts.push(label + ": " + literal(value));
      sendChat(hero, name, parts.join(" • "));
    } else {
      if (result)
        fields.unshift(
          ["Total", String(result.total)],
          ["Dice", breakdown(result)],
        );
      // Roll20 groups lines inside a template field. Escape each line before
      // joining it. Plain chat above must stay on one line.
      const rows = fields.map(
        ([label, value]) =>
          `{{${label}=${value.split("\n").map(literal).join("\n")}}}`,
      );
      sendChat(
        hero,
        name,
        [`&{template:default} {{name=${title}}}`, ...rows].join(" "),
      );
    }
  }
  return {
    detected,
    mode,
    change,
    unsaved,
    enabled,
    shareAbility: (power: SharedAbility) => publish(power),
    shareRoll: (result: Roll, ability?: SharedAbility | string) =>
      publish(ability, result),
  };
}

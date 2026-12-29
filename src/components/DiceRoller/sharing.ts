import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  beyond20Detected,
  subscribeBeyond20,
} from "../../utils/beyond20Detection";
import { breakdown, type Roll } from "../../pages/CharacterSheet/dice";

type Sharing = "off" | "card" | "text";

function sharingMode(value: string | null): Sharing {
  return value === "card" || value === "text" ? value : "off";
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

export function useRollPreference<T extends string | boolean>(
  key: string,
  parse: (value: string | null) => T,
) {
  const read = useCallback(() => {
    try {
      return parse(localStorage.getItem(key));
    } catch {
      // Storage may be blocked. Local rolls must still work.
      return parse(null);
    }
  }, [key, parse]);
  const [value, setValue] = useState(read);
  const [unsaved, setUnsaved] = useState(false);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) {
        setValue(read());
        setUnsaved(false);
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key, read]);

  function change(next: T) {
    setValue(next);
    try {
      localStorage.setItem(key, String(next));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  }

  return { value, change, unsaved };
}

export function useSharing(key: string) {
  const detected = useSyncExternalStore(subscribeBeyond20, beyond20Detected);
  const { value: mode, change, unsaved } = useRollPreference(key, sharingMode);
  const enabled = detected && mode !== "off";

  function publish(
    hero: string,
    name: string,
    title: string,
    fields: [string, string][],
    result?: Roll,
  ) {
    if (!enabled) return;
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
    publish,
  };
}

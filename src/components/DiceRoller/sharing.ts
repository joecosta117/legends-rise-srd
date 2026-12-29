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

type ChatUpgrade = { name: string; detail?: string; body: string };

function templateText(value: string) {
  return value.split("\n").map(literal).join("\n");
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
    upgrades?: readonly ChatUpgrade[],
  ) {
    if (!enabled) return;
    // Add template markup only around generated totals and escaped names.
    const rows = [
      mode === "text"
        ? "Legends Rise • " + title
        : `&{template:default} {{name=${title}}}`,
    ];
    if (result) {
      const dice = breakdown(result, "[]");
      rows.push(
        mode === "text"
          ? `Result: ${result.total} (${dice})`
          : `{{Result=**${result.total}** (${dice})}}`,
      );
    }
    if (mode === "text") {
      for (const [label, value] of fields)
        rows.push(label + ": " + literal(value));
    } else {
      // Only template fields can contain structural line breaks.
      for (const [label, value] of fields)
        rows.push(`{{${label}=${templateText(value)}}}`);
    }
    if (upgrades?.length) {
      const items = upgrades.map(({ name, detail, body }) => {
        const label = literal(name);
        const suffix = detail ? " · " + literal(detail) : "";
        if (mode === "text") return label + suffix + " — " + literal(body);
        return "**" + label + "**" + suffix + "\n" + templateText(body);
      });
      rows.push(
        mode === "text"
          ? "Upgrades: " + items.join(" • ")
          : "{{Upgrades=" + items.join("\n\n") + "}}",
      );
    }
    sendChat(hero, name, rows.join(mode === "text" ? " • " : " "));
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
